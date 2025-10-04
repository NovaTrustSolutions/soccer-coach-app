import { apiService } from './ApiService';

export interface PlayerLevel {
  id: string;
  playerId: string;
  currentLevel: number;
  currentXP: number;
  xpForNextLevel: number;
  totalXP: number;
  levelProgress: number; // percentage to next level
  lastLevelUp: string;
  createdAt: string;
  updatedAt: string;
}

export interface XPTransaction {
  id: string;
  playerId: string;
  amount: number;
  type: 'earned' | 'spent' | 'bonus' | 'penalty';
  source: 'drill' | 'game' | 'training' | 'achievement' | 'challenge' | 'daily_login' | 'streak';
  sourceId?: string;
  description: string;
  metadata?: {
    drillId?: string;
    gameId?: string;
    achievementId?: string;
    multiplier?: number;
  };
  createdAt: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  category: 'skill' | 'achievement' | 'social' | 'special' | 'seasonal';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  requirements: {
    type: 'xp_threshold' | 'drill_completion' | 'game_wins' | 'streak' | 'social' | 'custom';
    target: number;
    timeframe?: 'daily' | 'weekly' | 'monthly' | 'season' | 'all_time';
  };
  rewards?: {
    xp?: number;
    title?: string;
    feature?: string;
  };
  isActive: boolean;
  createdAt: string;
}

export interface PlayerBadge {
  id: string;
  playerId: string;
  badgeId: string;
  earnedAt: string;
  progress: number; // percentage towards earning
  isNew: boolean; // for UI notifications
  badge?: Badge;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  badgeId?: string;
  category: 'performance' | 'training' | 'social' | 'milestone' | 'seasonal';
  type: 'single' | 'progressive' | 'tiered' | 'hidden';
  requirements: {
    metric: string;
    target: number;
    comparison: 'gte' | 'lte' | 'eq';
    timeframe?: string;
  };
  rewards: {
    xp: number;
    badge?: string;
    title?: string;
  };
  isSecret: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface PlayerAchievement {
  id: string;
  playerId: string;
  achievementId: string;
  progress: number;
  isCompleted: boolean;
  completedAt?: string;
  achievement?: Achievement;
}

export interface LeaderboardEntry {
  playerId: string;
  playerName: string;
  avatar?: string;
  level: number;
  totalXP: number;
  position: number;
  teamName?: string;
  badges: number;
  achievements: number;
  trend: 'up' | 'down' | 'same';
  change: number; // position change from last period
}

export interface ProgressStats {
  totalXP: number;
  currentLevel: number;
  xpToNextLevel: number;
  levelProgress: number;
  weeklyXP: number;
  monthlyXP: number;
  badgesEarned: number;
  achievementsUnlocked: number;
  currentStreak: number;
  longestStreak: number;
  favoriteActivity: string;
  totalActivities: number;
}

export interface CreateXPTransactionData {
  playerId: string;
  amount: number;
  type: XPTransaction['type'];
  source: XPTransaction['source'];
  sourceId?: string;
  description: string;
  metadata?: any;
}

export interface ProgressFilter {
  playerId?: string;
  timeframe?: 'day' | 'week' | 'month' | 'year' | 'all';
  source?: XPTransaction['source'];
  type?: XPTransaction['type'];
  sortBy?: 'createdAt' | 'amount' | 'level';
  sortOrder?: 'asc' | 'desc';
}

export class ProgressService {
  async getPlayerLevel(playerId: string): Promise<PlayerLevel> {
    try {
      const response = await apiService.get<{ level: PlayerLevel }>(`/progress/${playerId}/level`);

      if (response.success && response.data) {
        return response.data.level;
      } else {
        throw new Error(response.message || 'Failed to load player level');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getCurrentPlayerLevel(): Promise<PlayerLevel> {
    try {
      const response = await apiService.get<{ level: PlayerLevel }>('/progress/level');

      if (response.success && response.data) {
        return response.data.level;
      } else {
        throw new Error(response.message || 'Failed to load current player level');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getXPTransactions(playerId: string, filter?: ProgressFilter): Promise<{
    transactions: XPTransaction[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalTransactions: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const params = new URLSearchParams();

      if (filter) {
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString());
          }
        });
      }

      const queryString = params.toString();
      const endpoint = `/progress/${playerId}/transactions${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{
        transactions: XPTransaction[];
        pagination: any;
      }>(endpoint);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load XP transactions');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async createXPTransaction(transactionData: CreateXPTransactionData): Promise<XPTransaction> {
    try {
      const response = await apiService.post<{ transaction: XPTransaction }>('/progress/xp', transactionData);

      if (response.success && response.data) {
        return response.data.transaction;
      } else {
        throw new Error(response.message || 'Failed to create XP transaction');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerBadges(playerId: string): Promise<{
    badges: PlayerBadge[];
    count: number;
    recent: PlayerBadge[];
  }> {
    try {
      const response = await apiService.get<{
        badges: PlayerBadge[];
        count: number;
        recent: PlayerBadge[];
      }>(`/progress/${playerId}/badges`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load player badges');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getAvailableBadges(): Promise<{
    badges: Badge[];
    categories: string[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        badges: Badge[];
        categories: string[];
        count: number;
      }>('/progress/badges/available');

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load available badges');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerAchievements(playerId: string): Promise<{
    achievements: PlayerAchievement[];
    completed: PlayerAchievement[];
    inProgress: PlayerAchievement[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        achievements: PlayerAchievement[];
        completed: PlayerAchievement[];
        inProgress: PlayerAchievement[];
        count: number;
      }>(`/progress/${playerId}/achievements`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load player achievements');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getLeaderboard(
    timeframe: 'week' | 'month' | 'season' | 'all' = 'all',
    limit: number = 50
  ): Promise<{
    leaderboard: LeaderboardEntry[];
    userPosition?: number;
    totalPlayers: number;
  }> {
    try {
      const response = await apiService.get<{
        leaderboard: LeaderboardEntry[];
        userPosition?: number;
        totalPlayers: number;
      }>(`/progress/leaderboard?timeframe=${timeframe}&limit=${limit}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load leaderboard');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getProgressStats(playerId: string): Promise<ProgressStats> {
    try {
      const response = await apiService.get<{ stats: ProgressStats }>(`/progress/${playerId}/stats`);

      if (response.success && response.data) {
        return response.data.stats;
      } else {
        throw new Error(response.message || 'Failed to load progress stats');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async checkAchievements(playerId: string): Promise<{
    newAchievements: PlayerAchievement[];
    newBadges: PlayerBadge[];
    xpEarned: number;
  }> {
    try {
      const response = await apiService.post<{
        newAchievements: PlayerAchievement[];
        newBadges: PlayerBadge[];
        xpEarned: number;
      }>(`/progress/${playerId}/check-achievements`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to check achievements');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updatePlayerLevel(playerId: string, xpEarned: number): Promise<PlayerLevel> {
    try {
      const response = await apiService.post<{ level: PlayerLevel }>(`/progress/${playerId}/update-level`, {
        xpEarned,
      });

      if (response.success && response.data) {
        return response.data.level;
      } else {
        throw new Error(response.message || 'Failed to update player level');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getLevelRewards(level: number): Promise<{
    rewards: {
      xp: number;
      badge?: string;
      title?: string;
      feature?: string;
    };
    unlockedFeatures: string[];
  }> {
    try {
      const response = await apiService.get<{
        rewards: any;
        unlockedFeatures: string[];
      }>(`/progress/levels/${level}/rewards`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load level rewards');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getStreakInfo(playerId: string): Promise<{
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: string;
    streakRewards: {
      level: number;
      reward: string;
      claimed: boolean;
    }[];
  }> {
    try {
      const response = await apiService.get<{
        currentStreak: number;
        longestStreak: number;
        lastActivityDate: string;
        streakRewards: any[];
      }>(`/progress/${playerId}/streak`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load streak info');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async claimStreakReward(playerId: string, streakLevel: number): Promise<void> {
    try {
      const response = await apiService.post(`/progress/${playerId}/streak/claim`, {
        streakLevel,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to claim streak reward');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  // Utility methods
  calculateLevelProgress(currentXP: number, xpForNextLevel: number): number {
    if (xpForNextLevel === 0) return 100;
    return Math.min(Math.round((currentXP / xpForNextLevel) * 100), 100);
  }

  getXPForLevel(level: number): number {
    // XP required for each level follows a curve
    return Math.floor(100 * Math.pow(1.5, level - 1));
  }

  getLevelFromXP(totalXP: number): number {
    let level = 1;
    let xpRequired = 0;

    while (xpRequired <= totalXP) {
      xpRequired += this.getXPForLevel(level);
      level++;
    }

    return Math.max(1, level - 1);
  }

  formatXP(amount: number): string {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M XP`;
    } else if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K XP`;
    } else {
      return `${amount} XP`;
    }
  }

  getBadgeRarityColor(rarity: Badge['rarity']): string {
    switch (rarity) {
      case 'common': return '#9CA3AF'; // Gray
      case 'uncommon': return '#10B981'; // Green
      case 'rare': return '#3B82F6'; // Blue
      case 'epic': return '#8B5CF6'; // Purple
      case 'legendary': return '#F59E0B'; // Gold
      default: return '#6B7280';
    }
  }

  getAchievementCategoryColor(category: Achievement['category']): string {
    switch (category) {
      case 'performance': return '#EF4444'; // Red
      case 'training': return '#3B82F6'; // Blue
      case 'social': return '#10B981'; // Green
      case 'milestone': return '#F59E0B'; // Yellow
      case 'seasonal': return '#8B5CF6'; // Purple
      default: return '#6B7280';
    }
  }

  getLeaderboardPositionSuffix(position: number): string {
    if (position >= 11 && position <= 13) return 'th';
    const lastDigit = position % 10;
    switch (lastDigit) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  }

  formatTimeframe(timeframe: string): string {
    switch (timeframe) {
      case 'day': return 'Today';
      case 'week': return 'This Week';
      case 'month': return 'This Month';
      case 'year': return 'This Year';
      case 'all': return 'All Time';
      default: return timeframe;
    }
  }
}

export const progressService = new ProgressService();