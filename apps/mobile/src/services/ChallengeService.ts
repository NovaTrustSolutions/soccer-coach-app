import { apiService } from './ApiService';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'individual' | 'team' | 'global';
  category: 'skills' | 'fitness' | 'team-based' | 'seasonal';
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  creatorId: string;
  teamId?: string;
  rules: {
    targetValue: number;
    metric: string;
    timeframe: number;
    maxParticipants?: number;
  };
  settings: {
    isPublic: boolean;
    allowLateJoin: boolean;
    autoComplete: boolean;
    notifications: boolean;
  };
  startDate: string;
  endDate: string;
  metadata: {
    difficulty: 'easy' | 'medium' | 'hard';
    estimatedDuration: number;
    tags: string[];
    iconUrl?: string;
    featured?: boolean;
  };
  creator?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  team?: {
    id: string;
    name: string;
  };
  participants?: Array<{
    id: string;
    participantId: string;
    status: 'joined' | 'active' | 'completed' | 'withdrawn';
    joinedAt: string;
    participant?: {
      id: string;
      firstName: string;
      lastName: string;
    };
  }>;
  rewards?: Array<{
    id: string;
    type: 'xp' | 'badge' | 'title' | 'item' | 'feature';
    name: string;
    description?: string;
    rewardData: any;
    triggerCondition: 'completion' | 'milestone' | 'participation' | 'top_performer';
    isActive: boolean;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface ChallengeParticipant {
  id: string;
  challengeId: string;
  participantId: string;
  status: 'joined' | 'active' | 'completed' | 'withdrawn';
  joinedAt: string;
  completedAt?: string;
  metadata: {
    invitedBy?: string;
    joinMethod: 'direct' | 'invitation' | 'code';
    preferences?: {
      notifications: boolean;
      publicProgress: boolean;
    };
  };
  challenge?: Challenge;
  participant?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ChallengeProgress {
  id: string;
  challengeId: string;
  participantId: string;
  currentValue: number;
  targetValue: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressData?: {
    milestones: Array<{
      value: number;
      achievedAt?: string;
      reward?: string;
    }>;
    dailyProgress: Array<{
      date: string;
      value: number;
    }>;
    streak: {
      current: number;
      longest: number;
      lastActivity: string;
    };
  };
  startedAt?: string;
  completedAt?: string;
  metadata?: {
    lastUpdatedActivity?: string;
    source: 'manual' | 'auto' | 'game' | 'practice';
    notes?: string;
  };
  challenge?: Challenge;
  participant?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ChallengeFilter {
  type?: 'individual' | 'team' | 'global';
  category?: 'skills' | 'fitness' | 'team-based' | 'seasonal';
  status?: 'draft' | 'active' | 'completed' | 'cancelled';
  creatorId?: string;
  teamId?: string;
  isPublic?: boolean;
  featured?: boolean;
  search?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface CreateChallengeData {
  title: string;
  description: string;
  type: 'individual' | 'team' | 'global';
  category: 'skills' | 'fitness' | 'team-based' | 'seasonal';
  rules: {
    targetValue: number;
    metric: string;
    timeframe: number;
    maxParticipants?: number;
  };
  settings?: {
    isPublic?: boolean;
    allowLateJoin?: boolean;
    autoComplete?: boolean;
    notifications?: boolean;
  };
  startDate: string;
  endDate: string;
  metadata?: {
    difficulty?: 'easy' | 'medium' | 'hard';
    estimatedDuration?: number;
    tags?: string[];
    iconUrl?: string;
    featured?: boolean;
  };
  rewards?: Array<{
    type: 'xp' | 'badge' | 'title' | 'item' | 'feature';
    name: string;
    description?: string;
    rewardData: any;
    triggerCondition: 'completion' | 'milestone' | 'participation' | 'top_performer';
    triggerRules?: any;
    isActive?: boolean;
    maxClaims?: number;
    metadata?: any;
  }>;
}

export interface ChallengeLeaderboardEntry {
  participantId: string;
  participantName: string;
  currentValue: number;
  targetValue: number;
  progress: number;
  position: number;
}

export class ChallengeService {
  /**
   * Get all challenges with optional filtering
   */
  async getChallenges(filter?: ChallengeFilter): Promise<{
    challenges: Challenge[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalChallenges: number;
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
      const endpoint = `/challenges${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{
        challenges: Challenge[];
        pagination: any;
      }>(endpoint);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load challenges');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Get challenge by ID
   */
  async getChallengeById(id: string): Promise<{
    challenge: Challenge;
    leaderboard: ChallengeLeaderboardEntry[];
  }> {
    try {
      const response = await apiService.get<{
        challenge: Challenge;
        leaderboard: ChallengeLeaderboardEntry[];
      }>(`/challenges/${id}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load challenge');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Get featured challenges
   */
  async getFeaturedChallenges(): Promise<{
    challenges: Challenge[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        challenges: Challenge[];
        count: number;
      }>('/challenges/featured');

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load featured challenges');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Get challenges by category
   */
  async getChallengesByCategory(category: 'skills' | 'fitness' | 'team-based' | 'seasonal'): Promise<{
    challenges: Challenge[];
    category: string;
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        challenges: Challenge[];
        category: string;
        count: number;
      }>(`/challenges/category/${category}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load challenges by category');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Create a new challenge
   */
  async createChallenge(challengeData: CreateChallengeData): Promise<{
    message: string;
    challenge: Challenge;
  }> {
    try {
      const response = await apiService.post<{ message: string; challenge: Challenge }>('/challenges', challengeData);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to create challenge');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Join a challenge
   */
  async joinChallenge(challengeId: string): Promise<{
    message: string;
    participant: ChallengeParticipant;
  }> {
    try {
      const response = await apiService.post<{ message: string; participant: ChallengeParticipant }>(
        `/challenges/${challengeId}/join`,
        {}
      );

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to join challenge');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Update challenge progress
   */
  async updateChallengeProgress(
    challengeId: string,
    progressData: {
      currentValue: number;
      targetValue: number;
      status?: 'not_started' | 'in_progress' | 'completed' | 'failed';
      progressData?: any;
      startedAt?: string;
      completedAt?: string;
      metadata?: any;
    }
  ): Promise<{
    message: string;
    progress: ChallengeProgress;
  }> {
    try {
      const response = await apiService.put<{ message: string; progress: ChallengeProgress }>(
        `/challenges/${challengeId}/progress`,
        progressData
      );

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to update challenge progress');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Get user's active challenges
   */
  async getUserActiveChallenges(): Promise<{
    challenges: Challenge[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        challenges: Challenge[];
        count: number;
      }>('/challenges/user/active');

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load user challenges');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Get user's challenge progress for a specific challenge
   */
  async getUserChallengeProgress(challengeId: string): Promise<{
    progress: ChallengeProgress;
  }> {
    try {
      const response = await apiService.get<{ progress: ChallengeProgress }>(
        `/challenges/${challengeId}/user/progress`
      );

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load challenge progress');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Get challenge leaderboard
   */
  async getChallengeLeaderboard(challengeId: string): Promise<{
    leaderboard: ChallengeLeaderboardEntry[];
    challengeId: string;
    totalParticipants: number;
  }> {
    try {
      const response = await apiService.get<{
        leaderboard: ChallengeLeaderboardEntry[];
        challengeId: string;
        totalParticipants: number;
      }>(`/challenges/${challengeId}/leaderboard`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load challenge leaderboard');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Leave a challenge
   */
  async leaveChallenge(challengeId: string): Promise<{
    message: string;
  }> {
    try {
      const response = await apiService.post<{ message: string }>(
        `/challenges/${challengeId}/leave`,
        {}
      );

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to leave challenge');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  /**
   * Calculate challenge progress percentage
   */
  calculateProgress(currentValue: number, targetValue: number): number {
    if (targetValue === 0) return 0;
    return Math.min(Math.round((currentValue / targetValue) * 100), 100);
  }

  /**
   * Check if challenge is completed
   */
  isChallengeCompleted(progress: ChallengeProgress): boolean {
    return progress.status === 'completed' || progress.currentValue >= progress.targetValue;
  }

  /**
   * Get days remaining for a challenge
   */
  getDaysRemaining(endDate: string): number {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  /**
   * Check if challenge is active
   */
  isChallengeActive(challenge: Challenge): boolean {
    const now = new Date();
    const start = new Date(challenge.startDate);
    const end = new Date(challenge.endDate);

    return challenge.status === 'active' && now >= start && now <= end;
  }

  /**
   * Get challenge status color for UI
   */
  getChallengeStatusColor(challenge: Challenge): string {
    if (challenge.status === 'completed') return '#10B981'; // Green
    if (challenge.status === 'active') return '#3B82F6'; // Blue
    if (challenge.status === 'cancelled') return '#EF4444'; // Red
    return '#6B7280'; // Gray for draft
  }

  /**
   * Get challenge difficulty color for UI
   */
  getDifficultyColor(difficulty: 'easy' | 'medium' | 'hard'): string {
    switch (difficulty) {
      case 'easy': return '#10B981'; // Green
      case 'medium': return '#F59E0B'; // Yellow
      case 'hard': return '#EF4444'; // Red
      default: return '#6B7280'; // Gray
    }
  }

  /**
   * Format challenge metric for display
   */
  formatMetric(metric: string, value: number): string {
    switch (metric.toLowerCase()) {
      case 'goals':
        return `${value} goal${value !== 1 ? 's' : ''}`;
      case 'distance':
        return `${value} km`;
      case 'sessions':
        return `${value} session${value !== 1 ? 's' : ''}`;
      case 'wins':
        return `${value} win${value !== 1 ? 's' : ''}`;
      case 'points':
        return `${value} point${value !== 1 ? 's' : ''}`;
      default:
        return `${value} ${metric}`;
    }
  }
}

export const challengeService = new ChallengeService();