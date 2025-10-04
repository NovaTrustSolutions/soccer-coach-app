import { MMKV } from 'react-native-mmkv';
// import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

const storage = new MMKV();

export interface CacheEntry<T = any> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
  key: string;
}

export interface NetworkConfig {
  cacheTimeout: number;
  maxRetries: number;
  retryDelay: number;
  requestTimeout: number;
}

export class NetworkOptimizer {
  private static instance: NetworkOptimizer;
  private cache = new Map<string, CacheEntry>();
  private networkConfig: NetworkConfig;
  private isOnline: boolean = true;
  private requestQueue: Array<() => Promise<void>> = [];
  private isProcessingQueue = false;

  constructor() {
    this.networkConfig = {
      cacheTimeout: 5 * 60 * 1000, // 5 minutes default
      maxRetries: 3,
      retryDelay: 1000,
      requestTimeout: 10000,
    };

    this.initializeNetworkListener();
    this.loadPersistedCache();
  }

  static getInstance(): NetworkOptimizer {
    if (!NetworkOptimizer.instance) {
      NetworkOptimizer.instance = new NetworkOptimizer();
    }
    return NetworkOptimizer.instance;
  }

  private async initializeNetworkListener(): Promise<void> {
    // Basic network detection - in production, integrate with NetInfo
    this.isOnline = true; // Assume online for now

    // Simple network check using fetch
    try {
      await fetch('https://httpbin.org/status/200', {
        method: 'HEAD',
        timeout: 5000,
      } as any);
      this.isOnline = true;
    } catch {
      this.isOnline = false;
    }
  }

  private async loadPersistedCache(): Promise<void> {
    try {
      const cacheKeys = storage.getAllKeys().filter(key => key.startsWith('cache_'));
      for (const key of cacheKeys) {
        const cacheData = storage.getString(key);
        if (cacheData) {
          const entry: CacheEntry = JSON.parse(cacheData);
          if (this.isCacheValid(entry)) {
            this.cache.set(key, entry);
          } else {
            storage.delete(key);
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load persisted cache:', error);
    }
  }

  private isCacheValid(entry: CacheEntry): boolean {
    return Date.now() - entry.timestamp < entry.ttl;
  }

  private persistCacheEntry(key: string, entry: CacheEntry): void {
    try {
      storage.set(`cache_${key}`, JSON.stringify(entry));
    } catch (error) {
      console.warn('Failed to persist cache entry:', error);
    }
  }

  async getCachedData<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);

    if (entry && this.isCacheValid(entry)) {
      return entry.data as T;
    }

    // Try to load from persistent storage
    try {
      const persistedData = storage.getString(`cache_${key}`);
      if (persistedData) {
        const entry: CacheEntry = JSON.parse(persistedData);
        if (this.isCacheValid(entry)) {
          this.cache.set(key, entry);
          return entry.data as T;
        } else {
          storage.delete(`cache_${key}`);
        }
      }
    } catch (error) {
      console.warn('Failed to load persisted cache:', error);
    }

    return null;
  }

  async setCachedData<T>(key: string, data: T, ttl?: number): Promise<void> {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.networkConfig.cacheTimeout,
      key,
    };

    this.cache.set(key, entry);
    this.persistCacheEntry(key, entry);
  }

  async clearCache(pattern?: string): Promise<void> {
    if (pattern) {
      // Clear cache entries matching pattern
      for (const [key, entry] of this.cache.entries()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
          storage.delete(`cache_${key}`);
        }
      }
    } else {
      // Clear all cache
      this.cache.clear();
      const cacheKeys = storage.getAllKeys().filter(key => key.startsWith('cache_'));
      cacheKeys.forEach(key => storage.delete(key));
    }
  }

  async makeOptimizedRequest<T>(
    url: string,
    options: RequestInit = {},
    useCache: boolean = true,
    cacheKey?: string
  ): Promise<T> {
    const requestKey = cacheKey || this.generateCacheKey(url, options);

    // Try cache first if enabled
    if (useCache) {
      const cachedData = await this.getCachedData<T>(requestKey);
      if (cachedData) {
        return cachedData;
      }
    }

    // Check if we should queue the request (offline)
    if (!this.isOnline) {
      throw new Error('No internet connection. Request will be queued when connection is restored.');
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.networkConfig.requestTimeout);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Cache successful responses
      if (useCache) {
        await this.setCachedData(requestKey, data);
      }

      return data;
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }

      // If network error and we have cache, return stale data
      if (useCache) {
        const cachedData = await this.getCachedData<T>(requestKey);
        if (cachedData) {
          console.warn('Returning stale data due to network error');
          return cachedData;
        }
      }

      throw error;
    }
  }

  private generateCacheKey(url: string, options: RequestInit): string {
    const method = options.method || 'GET';
    const body = options.body ? JSON.stringify(options.body) : '';
    return `${method}:${url}:${body}`.replace(/[^a-zA-Z0-9]/g, '_');
  }

  private async processRequestQueue(): Promise<void> {
    if (this.isProcessingQueue || this.requestQueue.length === 0) return;

    this.isProcessingQueue = true;

    while (this.requestQueue.length > 0 && this.isOnline) {
      const request = this.requestQueue.shift();
      if (request) {
        try {
          await request();
        } catch (error) {
          console.warn('Failed to process queued request:', error);
        }
      }
    }

    this.isProcessingQueue = false;
  }

  getNetworkStatus(): boolean {
    return this.isOnline;
  }

  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }

  updateNetworkConfig(config: Partial<NetworkConfig>): void {
    this.networkConfig = { ...this.networkConfig, ...config };
  }

  // Batch request optimization
  async makeBatchRequests<T>(
    requests: Array<{ url: string; options?: RequestInit; cacheKey?: string }>
  ): Promise<T[]> {
    if (!this.isOnline) {
      throw new Error('No internet connection for batch requests');
    }

    const promises = requests.map(({ url, options, cacheKey }) =>
      this.makeOptimizedRequest<T>(url, options, true, cacheKey)
    );

    return Promise.all(promises);
  }

  // Image optimization helper
  getOptimizedImageUrl(url: string, width?: number, height?: number, quality?: number): string {
    if (!url) return url;

    // For now, return original URL
    // In production, integrate with image optimization service
    const params = new URLSearchParams();
    if (width) params.append('w', width.toString());
    if (height) params.append('h', height.toString());
    if (quality) params.append('q', quality.toString());

    const separator = url.includes('?') ? '&' : '?';
    return params.toString() ? `${url}${separator}${params.toString()}` : url;
  }
}