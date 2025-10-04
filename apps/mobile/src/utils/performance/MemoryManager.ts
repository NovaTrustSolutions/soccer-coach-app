import { MMKV } from 'react-native-mmkv';

const storage = new MMKV();

export interface MemoryStats {
  heapUsed: number;
  heapTotal: number;
  external: number;
  rss: number;
  timestamp: number;
}

export interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  networkRequests: number;
  cacheHits: number;
  cacheMisses: number;
}

export class MemoryManager {
  private static instance: MemoryManager;
  private memoryHistory: MemoryStats[] = [];
  private maxHistorySize = 100;
  private cleanupInterval: number | null = null;
  private isMonitoring = false;

  static getInstance(): MemoryManager {
    if (!MemoryManager.instance) {
      MemoryManager.instance = new MemoryManager();
    }
    return MemoryManager.instance;
  }

  startMonitoring(interval: number = 5000): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.collectMemoryStats();

    this.cleanupInterval = setInterval(() => {
      this.collectMemoryStats();
      this.detectMemoryLeaks();
    }, interval);
  }

  stopMonitoring(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.isMonitoring = false;
  }

  private collectMemoryStats(): void {
    try {
      // In React Native, we can use Performance API or custom native module
      const memInfo = {
        heapUsed: 0, // Would be populated by native module
        heapTotal: 0,
        external: 0,
        rss: 0,
        timestamp: Date.now(),
      };

      this.memoryHistory.push(memInfo);

      // Keep only recent history
      if (this.memoryHistory.length > this.maxHistorySize) {
        this.memoryHistory = this.memoryHistory.slice(-this.maxHistorySize);
      }

      // Store in persistent storage periodically
      if (this.memoryHistory.length % 10 === 0) {
        this.persistMemoryStats();
      }
    } catch (error) {
      console.warn('Failed to collect memory stats:', error);
    }
  }

  private detectMemoryLeaks(): void {
    if (this.memoryHistory.length < 10) return;

    const recent = this.memoryHistory.slice(-10);
    const older = this.memoryHistory.slice(-20, -10);

    const recentAvg = recent.reduce((sum, stat) => sum + (stat.heapUsed || 0), 0) / recent.length;
    const olderAvg = older.reduce((sum, stat) => sum + (stat.heapUsed || 0), 0) / older.length;

    const increasePercentage = ((recentAvg - olderAvg) / olderAvg) * 100;

    // If memory usage increased by more than 50% in the last period, log warning
    if (increasePercentage > 50) {
      console.warn(`Potential memory leak detected: ${increasePercentage.toFixed(2)}% increase`);
      this.logMemoryWarning(increasePercentage);
    }
  }

  private persistMemoryStats(): void {
    try {
      const statsKey = `memory_stats_${Date.now()}`;
      storage.set(statsKey, JSON.stringify(this.memoryHistory.slice(-20)));
    } catch (error) {
      console.warn('Failed to persist memory stats:', error);
    }
  }

  private logMemoryWarning(increasePercentage: number): void {
    const warning = {
      type: 'memory_leak_warning',
      increasePercentage,
      timestamp: Date.now(),
      historyLength: this.memoryHistory.length,
    };

    try {
      const warnings = this.getStoredWarnings();
      warnings.push(warning);

      // Keep only last 50 warnings
      if (warnings.length > 50) {
        warnings.splice(0, warnings.length - 50);
      }

      storage.set('memory_warnings', JSON.stringify(warnings));
    } catch (error) {
      console.warn('Failed to log memory warning:', error);
    }
  }

  private getStoredWarnings(): any[] {
    try {
      const warnings = storage.getString('memory_warnings');
      return warnings ? JSON.parse(warnings) : [];
    } catch {
      return [];
    }
  }

  getMemoryHistory(): MemoryStats[] {
    return [...this.memoryHistory];
  }

  getMemoryWarnings(): any[] {
    return this.getStoredWarnings();
  }

  clearHistory(): void {
    this.memoryHistory = [];
  }

  forceGarbageCollection(): void {
    // In React Native, we can't force GC directly
    // This is a placeholder for potential native module integration
    console.log('Garbage collection requested - implement native module for actual GC trigger');
  }

  getMemoryPressureLevel(): 'low' | 'medium' | 'high' | 'critical' {
    if (this.memoryHistory.length < 5) return 'low';

    const recent = this.memoryHistory.slice(-5);
    const avgUsage = recent.reduce((sum, stat) => sum + (stat.heapUsed || 0), 0) / recent.length;

    // These thresholds would need to be calibrated based on device capabilities
    if (avgUsage > 100 * 1024 * 1024) return 'critical'; // > 100MB
    if (avgUsage > 50 * 1024 * 1024) return 'high'; // > 50MB
    if (avgUsage > 25 * 1024 * 1024) return 'medium'; // > 25MB

    return 'low';
  }
}