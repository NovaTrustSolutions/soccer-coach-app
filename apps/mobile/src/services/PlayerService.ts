import { apiService } from './ApiService';

export interface Player {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  position?: 'goalkeeper' | 'defender' | 'midfielder' | 'forward';
  height?: number; // in cm
  weight?: number; // in kg
  dominantFoot?: 'left' | 'right' | 'both';
  avatar?: string;
  teamId?: string;
  level: number;
  totalXP: number;
  statistics: PlayerStatistics;
  achievements: PlayerAchievement[];
  createdAt: string;
  updatedAt: string;
}

export interface PlayerStatistics {
  gamesPlayed: number;
  goals: number;
  assists: number;
  minutesPlayed: number;
  averageRating: number;
  trainingSessions: number;
  drillsCompleted: number;
  skillAssessments: {
    shooting: number;
    passing: number;
    dribbling: number;
    defending: number;
    goalkeeping: number;
  };
  physicalStats: {
    speed: number;
    agility: number;
    endurance: number;
    strength: number;
  };
}

export interface PlayerAchievement {
  id: string;
  name: string;
  description: string;
  badgeId: string;
  earnedAt: string;
  category: 'performance' | 'training' | 'social' | 'milestone';
}

export interface CreatePlayerData {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  position?: 'goalkeeper' | 'defender' | 'midfielder' | 'forward';
  height?: number;
  weight?: number;
  dominantFoot?: 'left' | 'right' | 'both';
  teamId?: string;
}

export interface UpdatePlayerData extends Partial<CreatePlayerData> {
  statistics?: Partial<PlayerStatistics>;
}

export interface PlayerFilter {
  teamId?: string;
  position?: string;
  level?: {
    min?: number;
    max?: number;
  };
  search?: string;
  sortBy?: 'name' | 'level' | 'xp' | 'gamesPlayed' | 'goals';
  sortOrder?: 'asc' | 'desc';
}

export interface PlayerProgressData {
  playerId: string;
  activityType: 'game' | 'training' | 'drill' | 'assessment';
  activityId?: string;
  xpEarned: number;
  statistics?: Partial<PlayerStatistics>;
  notes?: string;
}

export interface PlayerLeaderboardEntry {
  playerId: string;
  playerName: string;
  avatar?: string;
  level: number;
  totalXP: number;
  position: number;
  teamName?: string;
  statistics: {
    goals: number;
    assists: number;
    gamesPlayed: number;
  };
}

export class PlayerService {
  async getPlayers(filter?: PlayerFilter): Promise<{
    players: Player[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalPlayers: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const params = new URLSearchParams();

      if (filter) {
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (typeof value === 'object' && !Array.isArray(value)) {
              Object.entries(value).forEach(([subKey, subValue]) => {
                if (subValue !== undefined && subValue !== null) {
                  params.append(`${key}[${subKey}]`, subValue.toString());
                }
              });
            } else {
              params.append(key, value.toString());
            }
          }
        });
      }

      const queryString = params.toString();
      const endpoint = `/players${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{
        players: Player[];
        pagination: any;
      }>(endpoint);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load players');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerById(id: string): Promise<Player> {
    try {
      const response = await apiService.get<{ player: Player }>(`/players/${id}`);

      if (response.success && response.data) {
        return response.data.player;
      } else {
        throw new Error(response.message || 'Failed to load player');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getCurrentPlayer(): Promise<Player> {
    try {
      const response = await apiService.get<{ player: Player }>('/players/me');

      if (response.success && response.data) {
        return response.data.player;
      } else {
        throw new Error(response.message || 'Failed to load current player');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async createPlayer(playerData: CreatePlayerData): Promise<Player> {
    try {
      const response = await apiService.post<{ player: Player }>('/players', playerData);

      if (response.success && response.data) {
        return response.data.player;
      } else {
        throw new Error(response.message || 'Failed to create player');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updatePlayer(id: string, playerData: UpdatePlayerData): Promise<Player> {
    try {
      const response = await apiService.put<{ player: Player }>(`/players/${id}`, playerData);

      if (response.success && response.data) {
        return response.data.player;
      } else {
        throw new Error(response.message || 'Failed to update player');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async deletePlayer(id: string): Promise<void> {
    try {
      const response = await apiService.delete(`/players/${id}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete player');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updatePlayerProgress(progressData: PlayerProgressData): Promise<void> {
    try {
      const response = await apiService.post('/players/progress', progressData);

      if (!response.success) {
        throw new Error(response.message || 'Failed to update player progress');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerStatistics(id: string): Promise<PlayerStatistics> {
    try {
      const response = await apiService.get<{ statistics: PlayerStatistics }>(`/players/${id}/statistics`);

      if (response.success && response.data) {
        return response.data.statistics;
      } else {
        throw new Error(response.message || 'Failed to load player statistics');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerAchievements(id: string): Promise<PlayerAchievement[]> {
    try {
      const response = await apiService.get<{ achievements: PlayerAchievement[] }>(`/players/${id}/achievements`);

      if (response.success && response.data) {
        return response.data.achievements;
      } else {
        throw new Error(response.message || 'Failed to load player achievements');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerLeaderboard(
    timeframe: 'week' | 'month' | 'season' | 'all' = 'all',
    limit: number = 50
  ): Promise<PlayerLeaderboardEntry[]> {
    try {
      const response = await apiService.get<{ leaderboard: PlayerLeaderboardEntry[] }>(
        `/players/leaderboard?timeframe=${timeframe}&limit=${limit}`
      );

      if (response.success && response.data) {
        return response.data.leaderboard;
      } else {
        throw new Error(response.message || 'Failed to load leaderboard');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getTeamPlayers(teamId: string): Promise<Player[]> {
    try {
      const response = await apiService.get<{ players: Player[] }>(`/teams/${teamId}/players`);

      if (response.success && response.data) {
        return response.data.players;
      } else {
        throw new Error(response.message || 'Failed to load team players');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async assignPlayerToTeam(playerId: string, teamId: string): Promise<void> {
    try {
      const response = await apiService.post(`/players/${playerId}/assign-team`, { teamId });

      if (!response.success) {
        throw new Error(response.message || 'Failed to assign player to team');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async removePlayerFromTeam(playerId: string): Promise<void> {
    try {
      const response = await apiService.delete(`/players/${playerId}/remove-team`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to remove player from team');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerSkillAssessment(playerId: string): Promise<{
    overallScore: number;
    skillBreakdown: PlayerStatistics['skillAssessments'];
    recommendations: string[];
    lastUpdated: string;
  }> {
    try {
      const response = await apiService.get<{
        assessment: any;
      }>(`/players/${playerId}/skill-assessment`);

      if (response.success && response.data) {
        return response.data.assessment;
      } else {
        throw new Error(response.message || 'Failed to load skill assessment');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updatePlayerSkillAssessment(
    playerId: string,
    skillData: Partial<PlayerStatistics['skillAssessments']>
  ): Promise<void> {
    try {
      const response = await apiService.put(`/players/${playerId}/skill-assessment`, skillData);

      if (!response.success) {
        throw new Error(response.message || 'Failed to update skill assessment');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  // Utility methods
  getPositionColor(position?: string): string {
    switch (position) {
      case 'goalkeeper': return '#10B981'; // Green
      case 'defender': return '#3B82F6'; // Blue
      case 'midfielder': return '#F59E0B'; // Yellow
      case 'forward': return '#EF4444'; // Red
      default: return '#6B7280'; // Gray
    }
  }

  formatPlayerName(player: Player): string {
    return `${player.firstName} ${player.lastName}`;
  }

  calculateAge(dateOfBirth?: string): number | null {
    if (!dateOfBirth) return null;

    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  getSkillLevel(score: number): 'beginner' | 'intermediate' | 'advanced' | 'expert' {
    if (score < 25) return 'beginner';
    if (score < 50) return 'intermediate';
    if (score < 75) return 'advanced';
    return 'expert';
  }

  formatPlayTime(minutes: number): string {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  }
}

export const playerService = new PlayerService();