import { MemoryManager } from '../utils/performance/MemoryManager';
import { NetworkOptimizer } from '../utils/performance/NetworkOptimizer';
import { ImageOptimizer } from '../utils/performance/ImageOptimizer';

export interface PerformanceMetrics {
  memoryUsage: number;
  renderTime: number;
  networkLatency: number;
  cacheHitRate: number;
  bundleSize: number;
  timestamp: number;
  sessionId: string;
}

export interface UserInteractionEvent {
  type: 'tap' | 'scroll' | 'navigation' | 'load' | 'error';
  target?: string;
  duration?: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private memoryManager: MemoryManager;
  private networkOptimizer: NetworkOptimizer;
  private imageOptimizer: ImageOptimizer;
  private metrics: PerformanceMetrics[] = [];
  private interactionEvents: UserInteractionEvent[] = [];
  private sessionId: string;
  private isMonitoring = false;
  private monitoringInterval: number | null = null;
  private renderStartTime = 0;

  constructor() {
    this.memoryManager = MemoryManager.getInstance();
    this.networkOptimizer = NetworkOptimizer.getInstance();
    this.imageOptimizer = ImageOptimizer.getInstance();
    this.sessionId = this.generateSessionId();
  }

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startMonitoring(interval: number = 10000): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.memoryManager.startMonitoring(5000);

    this.monitoringInterval = setInterval(() => {
      this.collectMetrics();
    }, interval);

    this.collectMetrics();
  }

  stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.memoryManager.stopMonitoring();
    this.isMonitoring = false;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async collectMetrics(): Promise<void> {
    try {
      const metrics: PerformanceMetrics = {
        memoryUsage: this.getCurrentMemoryUsage(),
        renderTime: this.getAverageRenderTime(),
        networkLatency: await this.getAverageNetworkLatency(),
        cacheHitRate: this.getCacheHitRate(),
        bundleSize: this.getEstimatedBundleSize(),
        timestamp: Date.now(),
        sessionId: this.sessionId,
      };

      this.metrics.push(metrics);

      // Keep only last 100 metrics
      if (this.metrics.length > 100) {
        this.metrics = this.metrics.slice(-100);
      }

      // Persist metrics periodically
      if (this.metrics.length % 10 === 0) {
        this.persistMetrics();
      }
    } catch (error) {
      console.warn('Failed to collect performance metrics:', error);
    }
  }

  private getCurrentMemoryUsage(): number {
    const history = this.memoryManager.getMemoryHistory();
    if (history.length === 0) return 0;

    const recent = history.slice(-5);
    return recent.reduce((sum, stat) => sum + (stat.heapUsed || 0), 0) / recent.length;
  }

  private getAverageRenderTime(): number {
    // This would integrate with React DevTools or custom render timing
    // For now, return a placeholder
    return 16; // ~60fps
  }

  private async getAverageNetworkLatency(): Promise<number> {
    // This would measure actual network requests
    // For now, return a placeholder
    return 100; // 100ms average
  }

  private getCacheHitRate(): number {
    const cacheStats = this.networkOptimizer.getCacheStats();
    // This would calculate actual hit rate from NetworkOptimizer
    return 0.85; // 85% hit rate placeholder
  }

  private getEstimatedBundleSize(): number {
    // This would get actual bundle size
    return 15 * 1024 * 1024; // 15MB placeholder
  }

  private persistMetrics(): void {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();

      const recentMetrics = this.metrics.slice(-20);
      storage.set(`performance_metrics_${this.sessionId}`, JSON.stringify(recentMetrics));
    } catch (error) {
      console.warn('Failed to persist performance metrics:', error);
    }
  }

  // User interaction tracking
  trackInteraction(event: Omit<UserInteractionEvent, 'timestamp'>): void {
    const interactionEvent: UserInteractionEvent = {
      ...event,
      timestamp: Date.now(),
    };

    this.interactionEvents.push(interactionEvent);

    // Keep only last 200 events
    if (this.interactionEvents.length > 200) {
      this.interactionEvents = this.interactionEvents.slice(-200);
    }

    // Persist interaction events periodically
    if (this.interactionEvents.length % 50 === 0) {
      this.persistInteractionEvents();
    }
  }

  private persistInteractionEvents(): void {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();

      const recentEvents = this.interactionEvents.slice(-100);
      storage.set(`interaction_events_${this.sessionId}`, JSON.stringify(recentEvents));
    } catch (error) {
      console.warn('Failed to persist interaction events:', error);
    }
  }

  // Performance measurement helpers
  startRenderMeasurement(): void {
    this.renderStartTime = performance.now();
  }

  endRenderMeasurement(componentName: string): void {
    const renderTime = performance.now() - this.renderStartTime;

    this.trackInteraction({
      type: 'load',
      target: componentName,
      duration: renderTime,
      metadata: { renderTime },
    });
  }

  // Analytics helpers
  getAveragePerformanceScore(): number {
    if (this.metrics.length === 0) return 0;

    const recent = this.metrics.slice(-10);
    const scores = recent.map(metric => this.calculatePerformanceScore(metric));

    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  private calculatePerformanceScore(metrics: PerformanceMetrics): number {
    let score = 100;

    // Memory score (0-100MB = 100, >200MB = 0)
    const memoryScore = Math.max(0, 100 - (metrics.memoryUsage / (1024 * 1024)) / 2);
    score = (score + memoryScore) / 2;

    // Render time score (16ms = 100, >50ms = 0)
    const renderScore = Math.max(0, 100 - (metrics.renderTime - 16) * 3);
    score = (score + renderScore) / 2;

    // Network latency score (0ms = 100, >500ms = 0)
    const networkScore = Math.max(0, 100 - metrics.networkLatency / 5);
    score = (score + networkScore) / 2;

    return Math.round(score);
  }

  // Error tracking integration
  trackError(error: Error, context?: string): void {
    this.trackInteraction({
      type: 'error',
      target: context || 'unknown',
      metadata: {
        message: error.message,
        stack: error.stack,
      },
    });
  }

  // Performance reporting
  generatePerformanceReport(): {
    sessionId: string;
    averageScore: number;
    metricsCount: number;
    interactionCount: number;
    memoryPressure: string;
    recommendations: string[];
  } {
    const averageScore = this.getAveragePerformanceScore();
    const memoryPressure = this.memoryManager.getMemoryPressureLevel();
    const recommendations = this.generateRecommendations(averageScore, memoryPressure);

    return {
      sessionId: this.sessionId,
      averageScore,
      metricsCount: this.metrics.length,
      interactionCount: this.interactionEvents.length,
      memoryPressure,
      recommendations,
    };
  }

  private generateRecommendations(score: number, memoryPressure: string): string[] {
    const recommendations: string[] = [];

    if (score < 70) {
      recommendations.push('Consider optimizing component renders');
    }

    if (memoryPressure === 'high' || memoryPressure === 'critical') {
      recommendations.push('High memory usage detected - consider memory optimization');
    }

    if (this.interactionEvents.filter(e => e.type === 'error').length > 5) {
      recommendations.push('Multiple errors detected - review error handling');
    }

    return recommendations;
  }

  // Getters for debugging
  getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  getInteractionEvents(): UserInteractionEvent[] {
    return [...this.interactionEvents];
  }

  getSessionId(): string {
    return this.sessionId;
  }

  // Cleanup
  clearData(): void {
    this.metrics = [];
    this.interactionEvents = [];
    this.sessionId = this.generateSessionId();
  }
}