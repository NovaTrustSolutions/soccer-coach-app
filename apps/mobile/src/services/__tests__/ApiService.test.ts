import { ApiService, ApiResponse, ApiError } from '../ApiService';

// Mock MMKV
jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn().mockImplementation(() => ({
    getString: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  })),
}));

// Mock fetch globally
const mockFetch = jest.fn();
(globalThis as any).fetch = mockFetch;

describe('ApiService', () => {
  let apiService: ApiService;
  let mockStorage: any;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    mockFetch.mockReset();

    // Create fresh instance for each test
    apiService = new ApiService('http://test-api.com');

    // Get the mock storage instance
    const MMKV = require('react-native-mmkv').MMKV;
    mockStorage = MMKV.mock.results[MMKV.mock.results.length - 1].value;
  });

  describe('Initialization', () => {
    test('should initialize with default values', () => {
      expect(apiService).toBeDefined();
      expect(apiService.isNetworkConnected()).toBe(true);
      expect(apiService.getOfflineQueueLength()).toBe(0);
    });

    test('should initialize with custom base URL', () => {
      const customApiService = new ApiService('https://custom-api.com');
      expect(customApiService).toBeDefined();
    });
  });

  describe('Authentication', () => {
    test('should get auth token from storage', async () => {
      const token = 'test-token';
      mockStorage.getString.mockReturnValue(token);

      const result = await apiService.getAuthToken();

      expect(mockStorage.getString).toHaveBeenCalledWith('auth_token');
      expect(result).toBe(token);
    });

    test('should return null when no auth token exists', async () => {
      mockStorage.getString.mockReturnValue(null);

      const result = await apiService.getAuthToken();

      expect(result).toBeNull();
    });

    test('should set auth token in storage', async () => {
      const token = 'new-token';

      await apiService.setAuthToken(token);

      expect(mockStorage.set).toHaveBeenCalledWith('auth_token', token);
    });

    test('should clear auth token from storage', async () => {
      await apiService.clearAuthToken();

      expect(mockStorage.delete).toHaveBeenCalledWith('auth_token');
    });
  });

  describe('HTTP Methods', () => {
    beforeEach(() => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ data: 'test-data', success: true }),
      });
    });

    test('should make GET request successfully', async () => {
      const response = await apiService.get('/test');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api.com/test',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
      expect(response.success).toBe(true);
      expect(response.data).toBe('test-data');
    });

    test('should make POST request with data', async () => {
      const postData = { name: 'test' };

      await apiService.post('/test', postData);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api.com/test',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify(postData),
        })
      );
    });

    test('should make PUT request', async () => {
      await apiService.put('/test/1', { id: 1 });

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api.com/test/1',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify({ id: 1 }),
        })
      );
    });

    test('should make PATCH request', async () => {
      await apiService.patch('/test/1', { name: 'updated' });

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api.com/test/1',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ name: 'updated' }),
        })
      );
    });

    test('should make DELETE request', async () => {
      await apiService.delete('/test/1');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api.com/test/1',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });

    test('should include auth token in request headers when available', async () => {
      const token = 'auth-token';
      mockStorage.getString.mockReturnValue(token);

      await apiService.get('/protected');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api.com/protected',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: `Bearer ${token}`,
          }),
        })
      );
    });

    test('should merge custom headers with default headers', async () => {
      const customHeaders = { 'Custom-Header': 'custom-value' };

      await apiService.get('/test', customHeaders);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api.com/test',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Custom-Header': 'custom-value',
          }),
        })
      );
    });
  });

  describe('Error Handling', () => {
    test('should handle HTTP error responses', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          message: 'Bad Request',
          code: 'VALIDATION_ERROR',
        }),
      });

      await expect(apiService.get('/test')).rejects.toMatchObject({
        message: 'Bad Request',
        code: 'VALIDATION_ERROR',
        status: 400,
      });
    });

    test('should handle network errors', async () => {
      mockFetch.mockRejectedValue(new Error('Network Error'));

      await expect(apiService.get('/test')).rejects.toThrow('Network Error');
    });

    test('should retry on 5xx errors', async () => {
      // First two calls fail with 500, third succeeds
      mockFetch
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          json: async () => ({ message: 'Server Error' }),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          json: async () => ({ message: 'Server Error' }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ data: 'success', success: true }),
        });

      const response = await apiService.get('/test');

      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(response.success).toBe(true);
    });

    test('should not retry on 4xx errors', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Bad Request' }),
      });

      await expect(apiService.get('/test')).rejects.toMatchObject({
        status: 400,
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    test('should handle malformed JSON responses', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new Error('Invalid JSON');
        },
      });

      const response = await apiService.get('/test');

      expect(response.success).toBe(true);
      expect(response.data).toEqual({});
    });
  });

  describe('Offline Queue', () => {
    beforeEach(() => {
      // Mock offline state
      Object.defineProperty(apiService, 'isOnline', { value: false, writable: true });
    });

    test('should queue requests when offline', async () => {
      mockFetch.mockRejectedValue(new Error('Network Error'));

      await expect(apiService.post('/test', { data: 'test' })).rejects.toThrow(
        'Request queued for when connection is restored'
      );

      expect(apiService.getOfflineQueueLength()).toBe(1);
    });

    test('should process offline queue when back online', async () => {
      // Add item to queue
      await expect(apiService.post('/test', { data: 'test' })).rejects.toThrow(
        'Request queued for when connection is restored'
      );

      // Mock successful response for queued request
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ data: 'success', success: true }),
      });

      // Go back online and process queue
      Object.defineProperty(apiService, 'isOnline', { value: true, writable: true });

      // Manually trigger queue processing (in real app this would be automatic)
      await (apiService as any).processOfflineQueue();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://test-api.com/test',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ data: 'test' }),
        })
      );
    });

    test('should clear offline queue', async () => {
      // Add some items to queue
      await expect(apiService.post('/test1', { data: 'test1' })).rejects.toThrow(
        'Request queued for when connection is restored'
      );
      await expect(apiService.post('/test2', { data: 'test2' })).rejects.toThrow(
        'Request queued for when connection is restored'
      );

      expect(apiService.getOfflineQueueLength()).toBe(2);

      await apiService.clearOfflineQueue();

      expect(apiService.getOfflineQueueLength()).toBe(0);
    });
  });

  describe('Response Validation', () => {
    test('should validate successful responses', () => {
      const validResponse: ApiResponse = {
        data: 'test',
        success: true,
      };

      expect(apiService.validateResponse(validResponse)).toBe(true);
    });

    test('should reject invalid responses', () => {
      const invalidResponse: ApiResponse = {
        data: 'test',
        success: false,
      };

      expect(apiService.validateResponse(invalidResponse)).toBe(false);
    });

    test('should handle undefined responses', () => {
      expect(apiService.validateResponse(undefined as any)).toBe(false);
    });
  });

  describe('Error Handling Helpers', () => {
    test('should handle ApiError objects', () => {
      const apiError: ApiError = {
        message: 'API Error',
        code: 'API_ERROR',
        status: 400,
        details: { field: 'name' },
      };

      const result = apiService.handleError(apiError);

      expect(result).toEqual(apiError);
    });

    test('should convert generic errors to ApiError', () => {
      const genericError = new Error('Generic error');

      const result = apiService.handleError(genericError);

      expect(result).toEqual({
        message: 'Generic error',
        code: 'UNKNOWN_ERROR',
        status: 0,
        details: genericError,
      });
    });

    test('should handle errors without message', () => {
      const errorWithoutMessage = {};

      const result = apiService.handleError(errorWithoutMessage);

      expect(result.message).toBe('An unexpected error occurred');
      expect(result.code).toBe('UNKNOWN_ERROR');
    });
  });
});