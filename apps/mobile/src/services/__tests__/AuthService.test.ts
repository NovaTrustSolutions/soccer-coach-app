import { AuthService, User, LoginCredentials, RegisterData, AuthResponse } from '../AuthService';

// Mock the ApiService
jest.mock('../ApiService', () => ({
  apiService: {
    post: jest.fn(),
    get: jest.fn(),
    put: jest.fn(),
    getAuthToken: jest.fn(),
    setAuthToken: jest.fn(),
    clearAuthToken: jest.fn(),
    handleError: jest.fn((error) => ({
      message: error.message || 'API Error',
      code: 'API_ERROR',
      status: error.status || 500,
    })),
  },
}));

// Mock MMKV
jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn().mockImplementation(() => ({
    getString: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  })),
}));

const mockApiService = require('../ApiService').apiService;

describe('AuthService', () => {
  let authService: AuthService;
  let mockStorage: any;

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'player',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  };

  const mockAuthResponse: AuthResponse = {
    user: mockUser,
    token: 'mock-token',
    refreshToken: 'mock-refresh-token',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Create fresh instance for each test
    authService = new AuthService();

    // Get the mock storage instance
    const MMKV = require('react-native-mmkv').MMKV;
    mockStorage = MMKV.mock.results[MMKV.mock.results.length - 1].value;
  });

  describe('Login', () => {
    const loginCredentials: LoginCredentials = {
      email: 'test@example.com',
      password: 'password123',
    };

    test('should login successfully with valid credentials', async () => {
      mockApiService.post.mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      });

      const result = await authService.login(loginCredentials);

      expect(mockApiService.post).toHaveBeenCalledWith('/auth/login', loginCredentials);
      expect(mockApiService.setAuthToken).toHaveBeenCalledWith(mockAuthResponse.token);
      expect(mockStorage.set).toHaveBeenCalledWith('refresh_token', mockAuthResponse.refreshToken);
      expect(mockStorage.set).toHaveBeenCalledWith('user_data', JSON.stringify(mockUser));
      expect(result).toEqual(mockAuthResponse);
    });

    test('should throw error when login fails', async () => {
      mockApiService.post.mockResolvedValue({
        success: false,
        message: 'Invalid credentials',
      });

      await expect(authService.login(loginCredentials)).rejects.toThrow('Invalid credentials');
    });

    test('should handle API errors during login', async () => {
      const apiError = new Error('Network error');
      mockApiService.post.mockRejectedValue(apiError);
      mockApiService.handleError.mockReturnValue({
        message: 'Network error',
        code: 'API_ERROR',
        status: 500,
      });

      await expect(authService.login(loginCredentials)).rejects.toThrow('Network error');
    });

    test('should handle login response without data', async () => {
      mockApiService.post.mockResolvedValue({
        success: true,
        data: null,
      });

      await expect(authService.login(loginCredentials)).rejects.toThrow('Login failed');
    });
  });

  describe('Registration', () => {
    const registerData: RegisterData = {
      email: 'newuser@example.com',
      password: 'password123',
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'coach',
    };

    test('should register successfully with valid data', async () => {
      mockApiService.post.mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      });

      const result = await authService.register(registerData);

      expect(mockApiService.post).toHaveBeenCalledWith('/auth/register', registerData);
      expect(mockApiService.setAuthToken).toHaveBeenCalledWith(mockAuthResponse.token);
      expect(result).toEqual(mockAuthResponse);
    });

    test('should throw error when registration fails', async () => {
      mockApiService.post.mockResolvedValue({
        success: false,
        message: 'Email already exists',
      });

      await expect(authService.register(registerData)).rejects.toThrow('Email already exists');
    });

    test('should handle registration errors', async () => {
      const apiError = new Error('Validation error');
      mockApiService.post.mockRejectedValue(apiError);

      await expect(authService.register(registerData)).rejects.toThrow('Validation error');
    });
  });

  describe('Logout', () => {
    test('should logout successfully when token exists', async () => {
      mockApiService.getAuthToken.mockResolvedValue('valid-token');
      mockApiService.post.mockResolvedValue({
        success: true,
      });

      await authService.logout();

      expect(mockApiService.post).toHaveBeenCalledWith('/auth/logout');
      expect(mockApiService.clearAuthToken).toHaveBeenCalled();
      expect(mockStorage.delete).toHaveBeenCalledWith('refresh_token');
      expect(mockStorage.delete).toHaveBeenCalledWith('user_data');
    });

    test('should logout locally even when API call fails', async () => {
      mockApiService.getAuthToken.mockResolvedValue('valid-token');
      mockApiService.post.mockRejectedValue(new Error('API Error'));

      await authService.logout();

      // Should still clear local data even if API call fails
      expect(mockApiService.clearAuthToken).toHaveBeenCalled();
      expect(mockStorage.delete).toHaveBeenCalledWith('refresh_token');
      expect(mockStorage.delete).toHaveBeenCalledWith('user_data');
    });

    test('should logout locally when no token exists', async () => {
      mockApiService.getAuthToken.mockResolvedValue(null);

      await authService.logout();

      // Should not call API logout when no token
      expect(mockApiService.post).not.toHaveBeenCalled();
      expect(mockApiService.clearAuthToken).toHaveBeenCalled();
      expect(mockStorage.delete).toHaveBeenCalledWith('refresh_token');
      expect(mockStorage.delete).toHaveBeenCalledWith('user_data');
    });
  });

  describe('Token Refresh', () => {
    test('should refresh token successfully', async () => {
      mockStorage.getString.mockReturnValue('refresh-token');
      mockApiService.post.mockResolvedValue({
        success: true,
        data: {
          token: 'new-token',
          refreshToken: 'new-refresh-token',
        },
      });

      const result = await authService.refreshToken();

      expect(mockApiService.post).toHaveBeenCalledWith('/auth/refresh', {
        refreshToken: 'refresh-token',
      });
      expect(mockApiService.setAuthToken).toHaveBeenCalledWith('new-token');
      expect(mockStorage.set).toHaveBeenCalledWith('refresh_token', 'new-refresh-token');
      expect(result.token).toBe('new-token');
    });

    test('should throw error when no refresh token available', async () => {
      mockStorage.getString.mockReturnValue(null);

      await expect(authService.refreshToken()).rejects.toThrow('No refresh token available');
    });

    test('should clear auth data when refresh fails', async () => {
      mockStorage.getString.mockReturnValue('refresh-token');
      mockApiService.post.mockRejectedValue(new Error('Refresh failed'));

      await expect(authService.refreshToken()).rejects.toThrow('Refresh failed');

      expect(mockApiService.clearAuthToken).toHaveBeenCalled();
      expect(mockStorage.delete).toHaveBeenCalledWith('refresh_token');
      expect(mockStorage.delete).toHaveBeenCalledWith('user_data');
    });
  });

  describe('Get Current User', () => {
    test('should get current user successfully', async () => {
      mockApiService.get.mockResolvedValue({
        success: true,
        data: { user: mockUser },
      });

      const result = await authService.getCurrentUser();

      expect(mockApiService.get).toHaveBeenCalledWith('/auth/profile');
      expect(mockStorage.set).toHaveBeenCalledWith('user_data', JSON.stringify(mockUser));
      expect(result).toEqual(mockUser);
    });

    test('should return null when getCurrentUser fails', async () => {
      mockApiService.get.mockResolvedValue({
        success: false,
      });

      const result = await authService.getCurrentUser();

      expect(result).toBeNull();
    });

    test('should return null when API call throws error', async () => {
      mockApiService.get.mockRejectedValue(new Error('API Error'));

      const result = await authService.getCurrentUser();

      expect(result).toBeNull();
    });
  });

  describe('Profile Management', () => {
    test('should update profile successfully', async () => {
      const updatedUser = { ...mockUser, firstName: 'Updated' };
      mockApiService.put.mockResolvedValue({
        success: true,
        data: { user: updatedUser },
      });

      const result = await authService.updateProfile({ firstName: 'Updated' });

      expect(mockApiService.put).toHaveBeenCalledWith('/auth/profile', { firstName: 'Updated' });
      expect(mockStorage.set).toHaveBeenCalledWith('user_data', JSON.stringify(updatedUser));
      expect(result).toEqual(updatedUser);
    });

    test('should throw error when profile update fails', async () => {
      mockApiService.put.mockResolvedValue({
        success: false,
        message: 'Update failed',
      });

      await expect(authService.updateProfile({ firstName: 'Updated' })).rejects.toThrow('Update failed');
    });
  });

  describe('Password Management', () => {
    test('should change password successfully', async () => {
      mockApiService.put.mockResolvedValue({
        success: true,
      });

      await authService.changePassword('oldPass', 'newPass');

      expect(mockApiService.put).toHaveBeenCalledWith('/auth/change-password', {
        currentPassword: 'oldPass',
        newPassword: 'newPass',
      });
    });

    test('should throw error when password change fails', async () => {
      mockApiService.put.mockResolvedValue({
        success: false,
        message: 'Current password is incorrect',
      });

      await expect(authService.changePassword('wrongPass', 'newPass')).rejects.toThrow(
        'Current password is incorrect'
      );
    });

    test('should handle forgot password request', async () => {
      mockApiService.post.mockResolvedValue({
        success: true,
      });

      await authService.forgotPassword('test@example.com');

      expect(mockApiService.post).toHaveBeenCalledWith('/auth/forgot-password', {
        email: 'test@example.com',
      });
    });

    test('should handle password reset', async () => {
      mockApiService.post.mockResolvedValue({
        success: true,
      });

      await authService.resetPassword('reset-token', 'newPassword');

      expect(mockApiService.post).toHaveBeenCalledWith('/auth/reset-password', {
        token: 'reset-token',
        newPassword: 'newPassword',
      });
    });
  });

  describe('Authentication State', () => {
    test('should return true when user is authenticated', async () => {
      mockApiService.getAuthToken.mockResolvedValue('valid-token');
      mockApiService.get.mockResolvedValue({
        success: true,
        data: { user: mockUser },
      });

      const result = await authService.isAuthenticated();

      expect(result).toBe(true);
      expect(mockApiService.get).toHaveBeenCalledWith('/auth/profile');
    });

    test('should return false when no token exists', async () => {
      mockApiService.getAuthToken.mockResolvedValue(null);

      const result = await authService.isAuthenticated();

      expect(result).toBe(false);
      expect(mockApiService.get).not.toHaveBeenCalled();
    });

    test('should return false when token is invalid', async () => {
      mockApiService.getAuthToken.mockResolvedValue('invalid-token');
      mockApiService.get.mockResolvedValue({
        success: false,
      });

      const result = await authService.isAuthenticated();

      expect(result).toBe(false);
    });

    test('should return false when API call throws error', async () => {
      mockApiService.getAuthToken.mockResolvedValue('token');
      mockApiService.get.mockRejectedValue(new Error('API Error'));

      const result = await authService.isAuthenticated();

      expect(result).toBe(false);
    });
  });

  describe('Stored Data Access', () => {
    test('should get stored user data', async () => {
      mockStorage.getString.mockReturnValue(JSON.stringify(mockUser));

      const result = await authService.getStoredUser();

      expect(mockStorage.getString).toHaveBeenCalledWith('user_data');
      expect(result).toEqual(mockUser);
    });

    test('should return null when no stored user data', async () => {
      mockStorage.getString.mockReturnValue(null);

      const result = await authService.getStoredUser();

      expect(result).toBeNull();
    });

    test('should handle malformed stored user data', async () => {
      mockStorage.getString.mockReturnValue('invalid-json');

      const result = await authService.getStoredUser();

      expect(result).toBeNull();
    });

    test('should get stored token', async () => {
      mockApiService.getAuthToken.mockResolvedValue('stored-token');

      const result = await authService.getStoredToken();

      expect(mockApiService.getAuthToken).toHaveBeenCalled();
      expect(result).toBe('stored-token');
    });
  });

  describe('Private Helper Methods', () => {
    test('should store auth data correctly', async () => {
      await (authService as any).storeAuthData(mockAuthResponse);

      expect(mockApiService.setAuthToken).toHaveBeenCalledWith(mockAuthResponse.token);
      expect(mockStorage.set).toHaveBeenCalledWith('refresh_token', mockAuthResponse.refreshToken);
      expect(mockStorage.set).toHaveBeenCalledWith('user_data', JSON.stringify(mockUser));
    });

    test('should clear auth data correctly', async () => {
      await (authService as any).clearAuthData();

      expect(mockApiService.clearAuthToken).toHaveBeenCalled();
      expect(mockStorage.delete).toHaveBeenCalledWith('refresh_token');
      expect(mockStorage.delete).toHaveBeenCalledWith('user_data');
    });

    test('should handle storage errors gracefully', async () => {
      mockStorage.set.mockImplementation(() => {
        throw new Error('Storage error');
      });

      await expect((authService as any).storeAuthData(mockAuthResponse)).rejects.toThrow('Storage error');
    });
  });
});