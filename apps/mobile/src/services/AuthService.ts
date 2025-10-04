import { apiService } from './ApiService';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'coach' | 'player' | 'parent';
  avatar?: string;
  teamId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'coach' | 'player' | 'parent';
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export interface RefreshTokenResponse {
  token: string;
  refreshToken?: string;
}

export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_DATA_KEY = 'user_data';

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiService.post<AuthResponse>('/auth/login', credentials);

      if (response.success && response.data) {
        await this.storeAuthData(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      const response = await apiService.post<AuthResponse>('/auth/register', userData);

      if (response.success && response.data) {
        await this.storeAuthData(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async logout(): Promise<void> {
    try {
      // Call logout endpoint if token exists
      const token = await apiService.getAuthToken();
      if (token) {
        await apiService.post('/auth/logout');
      }
    } catch (error) {
      // Continue with local logout even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      // Always clear local auth data
      await this.clearAuthData();
    }
  }

  async refreshToken(): Promise<RefreshTokenResponse> {
    try {
      const refreshToken = await this.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await apiService.post<RefreshTokenResponse>('/auth/refresh', {
        refreshToken,
      });

      if (response.success && response.data) {
        await this.storeAuthData(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Token refresh failed');
      }
    } catch (error: any) {
      await this.clearAuthData();
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await apiService.get<{ user: User }>('/auth/profile');

      if (response.success && response.data) {
        await this.updateUserData(response.data.user);
        return response.data.user;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  async updateProfile(userData: Partial<User>): Promise<User> {
    try {
      const response = await apiService.put<{ user: User }>('/auth/profile', userData);

      if (response.success && response.data) {
        await this.updateUserData(response.data.user);
        return response.data.user;
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      const response = await apiService.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      if (!response.success) {
        throw new Error(response.message || 'Password change failed');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async forgotPassword(email: string): Promise<void> {
    try {
      const response = await apiService.post('/auth/forgot-password', { email });

      if (!response.success) {
        throw new Error(response.message || 'Password reset request failed');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      const response = await apiService.post('/auth/reset-password', {
        token,
        newPassword,
      });

      if (!response.success) {
        throw new Error(response.message || 'Password reset failed');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await apiService.getAuthToken();
      if (!token) return false;

      // Verify token is still valid by making a request
      const user = await this.getCurrentUser();
      return user !== null;
    } catch (error) {
      return false;
    }
  }

  async getStoredUser(): Promise<User | null> {
    try {
      const userData = await this.getStoredUserData();
      return userData;
    } catch (error) {
      console.error('Failed to get stored user:', error);
      return null;
    }
  }

  async getStoredToken(): Promise<string | null> {
    return await apiService.getAuthToken();
  }

  // Private helper methods
  private async storeAuthData(authData: AuthResponse): Promise<void> {
    try {
      await apiService.setAuthToken(authData.token);
      if (authData.refreshToken) {
        await this.setRefreshToken(authData.refreshToken);
      }
      await this.setUserData(authData.user);
    } catch (error) {
      console.error('Failed to store auth data:', error);
      throw error;
    }
  }

  private async clearAuthData(): Promise<void> {
    try {
      await apiService.clearAuthToken();
      await this.clearRefreshToken();
      await this.clearUserData();
    } catch (error) {
      console.error('Failed to clear auth data:', error);
    }
  }

  private async getRefreshToken(): Promise<string | null> {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();
      return storage.getString(this.REFRESH_TOKEN_KEY) || null;
    } catch (error) {
      console.error('Failed to get refresh token:', error);
      return null;
    }
  }

  private async setRefreshToken(token: string): Promise<void> {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();
      storage.set(this.REFRESH_TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to set refresh token:', error);
    }
  }

  private async clearRefreshToken(): Promise<void> {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();
      storage.delete(this.REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to clear refresh token:', error);
    }
  }

  private async getStoredUserData(): Promise<User | null> {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();
      const userData = storage.getString(this.USER_DATA_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Failed to get stored user data:', error);
      return null;
    }
  }

  private async setUserData(user: User): Promise<void> {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();
      storage.set(this.USER_DATA_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to set user data:', error);
    }
  }

  private async updateUserData(user: User): Promise<void> {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();
      storage.set(this.USER_DATA_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to update user data:', error);
    }
  }

  private async clearUserData(): Promise<void> {
    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();
      storage.delete(this.USER_DATA_KEY);
    } catch (error) {
      console.error('Failed to clear user data:', error);
    }
  }
}

export const authService = new AuthService();