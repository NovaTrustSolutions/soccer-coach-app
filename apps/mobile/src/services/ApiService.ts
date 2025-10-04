import { MMKV } from 'react-native-mmkv';

const storage = new MMKV();

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
  errors?: string[];
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
  details?: any;
}

export interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  retryCondition?: (error: any) => boolean;
}

export interface OfflineQueueItem {
  id: string;
  url: string;
  method: string;
  data?: any;
  headers?: any;
  timestamp: number;
  retries: number;
}

export class ApiService {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;
  private retryConfig: RetryConfig;
  private offlineQueue: OfflineQueueItem[] = [];
  private isOnline: boolean = true;

  constructor(baseURL: string = 'http://localhost:3001/api') {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
    this.retryConfig = {
      maxRetries: 3,
      retryDelay: 1000,
      retryCondition: (error) => {
        // Retry on network errors or 5xx status codes
        return !error.response || error.response.status >= 500;
      },
    };

    this.initializeNetworkListener();
    this.loadOfflineQueue();
  }

  private async initializeNetworkListener(): Promise<void> {
    // For now, assume we're always online
    // In a real app, you'd integrate with NetInfo or similar
    this.isOnline = true;
  }

  private async loadOfflineQueue(): Promise<void> {
    try {
      const queueData = storage.getString('offline_queue');
      if (queueData) {
        this.offlineQueue = JSON.parse(queueData);
      }
    } catch (error) {
      console.error('Failed to load offline queue:', error);
    }
  }

  private async saveOfflineQueue(): Promise<void> {
    try {
      storage.set('offline_queue', JSON.stringify(this.offlineQueue));
    } catch (error) {
      console.error('Failed to save offline queue:', error);
    }
  }

  private async addToOfflineQueue(item: Omit<OfflineQueueItem, 'id' | 'timestamp' | 'retries'>): Promise<void> {
    const queueItem: OfflineQueueItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      retries: 0,
    };

    this.offlineQueue.push(queueItem);
    await this.saveOfflineQueue();
  }

  private async processOfflineQueue(): Promise<void> {
    if (!this.isOnline || this.offlineQueue.length === 0) return;

    const itemsToProcess = [...this.offlineQueue];
    this.offlineQueue = [];

    for (const item of itemsToProcess) {
      try {
        await this.makeRequest(item.method, item.url, item.data, item.headers);
      } catch (error) {
        // If still failing after being online, put back in queue
        if (item.retries < this.retryConfig.maxRetries) {
          item.retries++;
          this.offlineQueue.push(item);
        }
      }
    }

    await this.saveOfflineQueue();
  }

  async getAuthToken(): Promise<string | null> {
    try {
      return storage.getString('auth_token') || null;
    } catch (error) {
      console.error('Failed to get auth token:', error);
      return null;
    }
  }

  async setAuthToken(token: string): Promise<void> {
    try {
      storage.set('auth_token', token);
    } catch (error) {
      console.error('Failed to set auth token:', error);
    }
  }

  async clearAuthToken(): Promise<void> {
    try {
      storage.delete('auth_token');
    } catch (error) {
      console.error('Failed to clear auth token:', error);
    }
  }

  private async makeRequest<T = any>(
    method: string,
    endpoint: string,
    data?: any,
    headers?: Record<string, string>,
    retryCount: number = 0
  ): Promise<ApiResponse<T>> {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseURL}${endpoint}`;

    // Merge headers
    const requestHeaders = {
      ...this.defaultHeaders,
      ...headers,
    };

    // Add auth token if available
    const token = await this.getAuthToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }

    const config = {
      method,
      headers: requestHeaders,
      ...(data && (method.toLowerCase() !== 'get' ? { body: JSON.stringify(data) } : {})),
    };

    try {
      const response = await fetch(url, config);
      const responseData = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw {
          message: responseData.message || `HTTP ${response.status}: ${response.statusText}`,
          code: responseData.code || 'HTTP_ERROR',
          status: response.status,
          details: responseData,
        } as ApiError;
      }

      return {
        data: responseData.data || responseData,
        message: responseData.message,
        success: true,
        errors: responseData.errors,
      };
    } catch (error: any) {
      console.error(`API Request failed (${method} ${url}):`, error);

      // Check if we should retry
      if (
        retryCount < this.retryConfig.maxRetries &&
        this.retryConfig.retryCondition!(error)
      ) {
        await this.delay((retryCount + 1) * this.retryConfig.retryDelay);
        return this.makeRequest(method, endpoint, data, headers, retryCount + 1);
      }

      // If offline, queue the request
      if (!this.isOnline) {
        await this.addToOfflineQueue({
          url,
          method,
          data,
          headers: requestHeaders,
        });
        throw new Error('Request queued for when connection is restored');
      }

      throw error;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // HTTP methods
  async get<T = any>(endpoint: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.makeRequest<T>('GET', endpoint, undefined, headers);
  }

  async post<T = any>(
    endpoint: string,
    data?: any,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>('POST', endpoint, data, headers);
  }

  async put<T = any>(
    endpoint: string,
    data?: any,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>('PUT', endpoint, data, headers);
  }

  async patch<T = any>(
    endpoint: string,
    data?: any,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>('PATCH', endpoint, data, headers);
  }

  async delete<T = any>(endpoint: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.makeRequest<T>('DELETE', endpoint, undefined, headers);
  }

  // Utility methods
  isNetworkConnected(): boolean {
    return this.isOnline;
  }

  getOfflineQueueLength(): number {
    return this.offlineQueue.length;
  }

  async clearOfflineQueue(): Promise<void> {
    this.offlineQueue = [];
    await this.saveOfflineQueue();
  }

  // Error handling helpers
  handleError(error: any): ApiError {
    if (error.message && error.code && error.status) {
      return error as ApiError;
    }

    return {
      message: error.message || 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
      status: 0,
      details: error,
    };
  }

  // Response validation
  validateResponse<T>(response: ApiResponse<T>): boolean {
    return response && response.success === true;
  }
}

export const apiService = new ApiService();