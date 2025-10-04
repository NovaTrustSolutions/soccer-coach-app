import { MMKV } from 'react-native-mmkv';
import { authStore, User } from './AuthStore';

const storage = new MMKV();

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  notifications: {
    training: boolean;
    matches: boolean;
    achievements: boolean;
    team: boolean;
  };
  privacy: {
    showStats: boolean;
    showProfile: boolean;
    allowContact: boolean;
  };
}

export interface UserStats {
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalSessions: number;
  totalGoals: number;
  totalAssists: number;
  badges: string[];
  achievements: string[];
}

class UserStore {
  private static instance: UserStore;
  private _preferences: UserPreferences;
  private _stats: UserStats;
  private listeners: Set<(state: any) => void> = new Set();

  private constructor() {
    // Default preferences
    this._preferences = {
      theme: 'auto',
      language: 'en',
      notifications: {
        training: true,
        matches: true,
        achievements: true,
        team: true,
      },
      privacy: {
        showStats: true,
        showProfile: true,
        allowContact: true,
      },
    };

    // Default stats
    this._stats = {
      level: 1,
      xp: 0,
      xpToNextLevel: 100,
      totalSessions: 0,
      totalGoals: 0,
      totalAssists: 0,
      badges: [],
      achievements: [],
    };
  }

  static getInstance(): UserStore {
    if (!UserStore.instance) {
      UserStore.instance = new UserStore();
    }
    return UserStore.instance;
  }

  // Initialize user data from storage
  async initialize(): Promise<void> {
    try {
      // Load preferences
      const preferencesString = storage.getString('user_preferences');
      if (preferencesString) {
        this._preferences = { ...this._preferences, ...JSON.parse(preferencesString) };
      }

      // Load stats
      const statsString = storage.getString('user_stats');
      if (statsString) {
        this._stats = { ...this._stats, ...JSON.parse(statsString) };
      }

      // Listen to auth changes
      authStore.subscribe((authState) => {
        if (authState.user) {
          this.loadUserData(authState.user.id);
        }
      });
    } catch (error) {
      console.error('Error initializing user store:', error);
    }
  }

  // Load user-specific data
  private async loadUserData(userId: string): Promise<void> {
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`http://localhost:3001/api/users/${userId}/data`, {
        headers: {
          'Authorization': `Bearer ${authStore.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        this.updateStats(data.stats);
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }

  // Update user preferences
  async updatePreferences(newPreferences: Partial<UserPreferences>): Promise<void> {
    try {
      this._preferences = { ...this._preferences, ...newPreferences };
      storage.set('user_preferences', JSON.stringify(this.preferences));

      // TODO: Sync with server
      if (authStore.user) {
        await fetch(`http://localhost:3001/api/users/${authStore.user.id}/preferences`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authStore.token}`,
          },
          body: JSON.stringify(this.preferences),
        });
      }

      this.notifyListeners();
    } catch (error) {
      console.error('Error updating preferences:', error);
    }
  }

  // Update user stats
  updateStats(newStats: Partial<UserStats>): void {
    this._stats = { ...this._stats, ...newStats };
    storage.set('user_stats', JSON.stringify(this.stats));
    this.notifyListeners();
  }

  // Add XP and handle level up
  addXP(amount: number): void {
    let newXP = this._stats.xp + amount;
    let newLevel = this._stats.level;
    let xpToNextLevel = this._stats.xpToNextLevel;

    // Simple level calculation (can be made more complex)
    while (newXP >= xpToNextLevel) {
      newLevel++;
      newXP -= xpToNextLevel;
      xpToNextLevel = newLevel * 100; // Increase XP requirement per level
    }

    this.updateStats({
      xp: newXP,
      level: newLevel,
      xpToNextLevel,
    });
  }

  // Subscribe to state changes
  subscribe(listener: (state: any) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get current state
  getState() {
    return {
      preferences: this.preferences,
      stats: this.stats,
    };
  }

  // Getters
  get preferences(): UserPreferences {
    return { ...this._preferences };
  }

  get stats(): UserStats {
    return { ...this._stats };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.getState()));
  }
}

// Export singleton instance
export const userStore = UserStore.getInstance();