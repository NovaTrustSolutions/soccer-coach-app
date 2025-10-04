import AsyncStorage from '@react-native-async-storage/async-storage';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV();

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'coach' | 'player' | 'parent';
  avatar?: string;
  teamId?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

class AuthStore {
  private static instance: AuthStore;
  private state: AuthState = {
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  };

  private listeners: Set<(state: AuthState) => void> = new Set();

  private constructor() {}

  static getInstance(): AuthStore {
    if (!AuthStore.instance) {
      AuthStore.instance = new AuthStore();
    }
    return AuthStore.instance;
  }

  // Initialize auth state from storage
  async initialize(): Promise<void> {
    try {
      const token = storage.getString('auth_token');
      const userString = storage.getString('user_data');

      if (token && userString) {
        const user = JSON.parse(userString);
        this.state = {
          user,
          token,
          isLoading: false,
          isAuthenticated: true,
        };
      } else {
        this.state = {
          user: null,
          token: null,
          isLoading: false,
          isAuthenticated: false,
        };
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      this.state = {
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      };
    }

    this.notifyListeners();
  }

  // Login user
  async login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      this.state.isLoading = true;
      this.notifyListeners();

      // TODO: Replace with actual API call
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();

      // Store auth data
      storage.set('auth_token', data.token);
      storage.set('user_data', JSON.stringify(data.user));

      this.state = {
        user: data.user,
        token: data.token,
        isLoading: false,
        isAuthenticated: true,
      };

      this.notifyListeners();
      return { success: true };
    } catch (error) {
      this.state.isLoading = false;
      this.notifyListeners();
      return { success: false, error: error instanceof Error ? error.message : 'Login failed' };
    }
  }

  // Register user
  async register(userData: {
    email: string;
    password: string;
    name: string;
    role: 'coach' | 'player' | 'parent';
  }): Promise<{ success: boolean; error?: string }> {
    try {
      this.state.isLoading = true;
      this.notifyListeners();

      // TODO: Replace with actual API call
      const response = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error('Registration failed');
      }

      const data = await response.json();

      // Store auth data
      storage.set('auth_token', data.token);
      storage.set('user_data', JSON.stringify(data.user));

      this.state = {
        user: data.user,
        token: data.token,
        isLoading: false,
        isAuthenticated: true,
      };

      this.notifyListeners();
      return { success: true };
    } catch (error) {
      this.state.isLoading = false;
      this.notifyListeners();
      return { success: false, error: error instanceof Error ? error.message : 'Registration failed' };
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      storage.delete('auth_token');
      storage.delete('user_data');

      this.state = {
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      };

      this.notifyListeners();
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  // Subscribe to auth state changes
  subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get current state
  getState(): AuthState {
    return { ...this.state };
  }

  // Getters
  get isAuthenticated(): boolean {
    return this.state.isAuthenticated;
  }

  get user(): User | null {
    return this.state.user;
  }

  get token(): string | null {
    return this.state.token;
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.getState()));
  }
}

// Export singleton instance
export const authStore = AuthStore.getInstance();