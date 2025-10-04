import { apiService } from './ApiService';

export interface Game {
  id: string;
  title: string;
  type: 'match' | 'training' | 'friendly' | 'tournament' | 'league';
  status: 'scheduled' | 'live' | 'completed' | 'cancelled' | 'postponed';
  homeTeam: {
    id: string;
    name: string;
    logo?: string;
  };
  awayTeam?: {
    id: string;
    name: string;
    logo?: string;
  };
  scheduledDate: string;
  actualStartTime?: string;
  actualEndTime?: string;
  venue: {
    name: string;
    address?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  competition?: {
    id: string;
    name: string;
    type: 'league' | 'cup' | 'tournament' | 'friendly';
  };
  season?: {
    id: string;
    name: string;
    year: number;
  };
  result?: {
    homeScore: number;
    awayScore?: number;
    winner?: 'home' | 'away' | 'draw';
    events: GameEvent[];
  };
  lineup?: {
    homeTeam: PlayerGameStats[];
    awayTeam?: PlayerGameStats[];
  };
  statistics?: GameStatistics;
  weather?: {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
  };
  attendance?: number;
  referee?: {
    name: string;
    license?: string;
  };
  notes?: string;
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface GameEvent {
  id: string;
  type: 'goal' | 'assist' | 'yellow_card' | 'red_card' | 'substitution' | 'injury' | 'timeout';
  minute: number;
  playerId: string;
  playerName: string;
  teamId: string;
  description?: string;
  additionalData?: {
    assistPlayerId?: string;
    substitutePlayerId?: string;
    injuryType?: string;
  };
}

export interface PlayerGameStats {
  playerId: string;
  playerName: string;
  jerseyNumber?: number;
  position?: string;
  statistics: {
    goals: number;
    assists: number;
    shots: number;
    shotsOnTarget: number;
    passes: number;
    passAccuracy: number;
    tackles: number;
    interceptions: number;
    fouls: number;
    yellowCards: number;
    redCards: number;
    minutesPlayed: number;
    rating?: number;
  };
  events: GameEvent[];
}

export interface GameStatistics {
  homeTeam: {
    possession: number;
    shots: number;
    shotsOnTarget: number;
    passes: number;
    passAccuracy: number;
    fouls: number;
    yellowCards: number;
    redCards: number;
    corners: number;
    offsides: number;
  };
  awayTeam?: {
    possession: number;
    shots: number;
    shotsOnTarget: number;
    passes: number;
    passAccuracy: number;
    fouls: number;
    yellowCards: number;
    redCards: number;
    corners: number;
    offsides: number;
  };
}

export interface CreateGameData {
  title: string;
  type: Game['type'];
  homeTeamId: string;
  awayTeamId?: string;
  scheduledDate: string;
  venue: {
    name: string;
    address?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  competitionId?: string;
  seasonId?: string;
  isPublic?: boolean;
  notes?: string;
}

export interface UpdateGameData extends Partial<CreateGameData> {
  status?: Game['status'];
  actualStartTime?: string;
  actualEndTime?: string;
  result?: Game['result'];
  lineup?: Game['lineup'];
  statistics?: GameStatistics;
  weather?: Game['weather'];
  attendance?: number;
  referee?: Game['referee'];
}

export interface GameFilter {
  teamId?: string;
  type?: Game['type'];
  status?: Game['status'];
  dateFrom?: string;
  dateTo?: string;
  venue?: string;
  competitionId?: string;
  seasonId?: string;
  isPublic?: boolean;
  sortBy?: 'date' | 'title' | 'status' | 'type';
  sortOrder?: 'asc' | 'desc';
}

export interface GameInvite {
  id: string;
  gameId: string;
  invitedTeamId: string;
  invitedBy: string;
  status: 'pending' | 'accepted' | 'declined';
  message?: string;
  responseMessage?: string;
  expiresAt: string;
  createdAt: string;
}

export class MatchdayService {
  async getGames(filter?: GameFilter): Promise<{
    games: Game[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalGames: number;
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
      const endpoint = `/games${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{
        games: Game[];
        pagination: any;
      }>(endpoint);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load games');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getGameById(id: string): Promise<Game> {
    try {
      const response = await apiService.get<{ game: Game }>(`/games/${id}`);

      if (response.success && response.data) {
        return response.data.game;
      } else {
        throw new Error(response.message || 'Failed to load game');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getUpcomingGames(teamId?: string, limit: number = 10): Promise<Game[]> {
    try {
      const params = new URLSearchParams();
      if (teamId) params.append('teamId', teamId);
      params.append('limit', limit.toString());

      const response = await apiService.get<{ games: Game[] }>(`/games/upcoming?${params}`);

      if (response.success && response.data) {
        return response.data.games;
      } else {
        throw new Error(response.message || 'Failed to load upcoming games');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getRecentGames(teamId?: string, limit: number = 10): Promise<Game[]> {
    try {
      const params = new URLSearchParams();
      if (teamId) params.append('teamId', teamId);
      params.append('limit', limit.toString());

      const response = await apiService.get<{ games: Game[] }>(`/games/recent?${params}`);

      if (response.success && response.data) {
        return response.data.games;
      } else {
        throw new Error(response.message || 'Failed to load recent games');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async createGame(gameData: CreateGameData): Promise<Game> {
    try {
      const response = await apiService.post<{ game: Game }>('/games', gameData);

      if (response.success && response.data) {
        return response.data.game;
      } else {
        throw new Error(response.message || 'Failed to create game');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updateGame(id: string, gameData: UpdateGameData): Promise<Game> {
    try {
      const response = await apiService.put<{ game: Game }>(`/games/${id}`, gameData);

      if (response.success && response.data) {
        return response.data.game;
      } else {
        throw new Error(response.message || 'Failed to update game');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async deleteGame(id: string): Promise<void> {
    try {
      const response = await apiService.delete(`/games/${id}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete game');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async startGame(id: string): Promise<Game> {
    try {
      const response = await apiService.post<{ game: Game }>(`/games/${id}/start`);

      if (response.success && response.data) {
        return response.data.game;
      } else {
        throw new Error(response.message || 'Failed to start game');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async endGame(id: string, finalResult: {
    homeScore: number;
    awayScore?: number;
    events: GameEvent[];
  }): Promise<Game> {
    try {
      const response = await apiService.post<{ game: Game }>(`/games/${id}/end`, finalResult);

      if (response.success && response.data) {
        return response.data.game;
      } else {
        throw new Error(response.message || 'Failed to end game');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async addGameEvent(gameId: string, event: Omit<GameEvent, 'id'>): Promise<GameEvent> {
    try {
      const response = await apiService.post<{ event: GameEvent }>(`/games/${gameId}/events`, event);

      if (response.success && response.data) {
        return response.data.event;
      } else {
        throw new Error(response.message || 'Failed to add game event');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updateGameEvent(gameId: string, eventId: string, event: Partial<GameEvent>): Promise<GameEvent> {
    try {
      const response = await apiService.put<{ event: GameEvent }>(`/games/${gameId}/events/${eventId}`, event);

      if (response.success && response.data) {
        return response.data.event;
      } else {
        throw new Error(response.message || 'Failed to update game event');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async removeGameEvent(gameId: string, eventId: string): Promise<void> {
    try {
      const response = await apiService.delete(`/games/${gameId}/events/${eventId}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to remove game event');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updatePlayerStats(gameId: string, playerId: string, stats: Partial<PlayerGameStats['statistics']>): Promise<PlayerGameStats> {
    try {
      const response = await apiService.put<{ playerStats: PlayerGameStats }>(`/games/${gameId}/players/${playerId}/stats`, stats);

      if (response.success && response.data) {
        return response.data.playerStats;
      } else {
        throw new Error(response.message || 'Failed to update player stats');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getGameInvites(gameId: string): Promise<{
    invites: GameInvite[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        invites: GameInvite[];
        count: number;
      }>(`/games/${gameId}/invites`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load game invites');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async sendGameInvite(gameId: string, teamId: string, message?: string): Promise<GameInvite> {
    try {
      const response = await apiService.post<{ invite: GameInvite }>(`/games/${gameId}/invites`, {
        teamId,
        message,
      });

      if (response.success && response.data) {
        return response.data.invite;
      } else {
        throw new Error(response.message || 'Failed to send game invite');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async respondToGameInvite(inviteId: string, accept: boolean, message?: string): Promise<void> {
    try {
      const response = await apiService.post(`/games/invites/${inviteId}/respond`, {
        accept,
        message,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to respond to game invite');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getTeamSchedule(teamId: string, startDate?: string, endDate?: string): Promise<Game[]> {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const queryString = params.toString();
      const endpoint = `/teams/${teamId}/schedule${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{ games: Game[] }>(endpoint);

      if (response.success && response.data) {
        return response.data.games;
      } else {
        throw new Error(response.message || 'Failed to load team schedule');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getGameStatistics(gameId: string): Promise<GameStatistics> {
    try {
      const response = await apiService.get<{ statistics: GameStatistics }>(`/games/${gameId}/statistics`);

      if (response.success && response.data) {
        return response.data.statistics;
      } else {
        throw new Error(response.message || 'Failed to load game statistics');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerGameHistory(playerId: string, limit: number = 20): Promise<{
    games: Game[];
    totalGames: number;
    statistics: {
      totalGoals: number;
      totalAssists: number;
      averageRating: number;
      winRate: number;
    };
  }> {
    try {
      const response = await apiService.get<{
        games: Game[];
        totalGames: number;
        statistics: any;
      }>(`/players/${playerId}/game-history?limit=${limit}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load player game history');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  // Utility methods
  getGameStatusColor(status: Game['status']): string {
    switch (status) {
      case 'scheduled': return '#3B82F6'; // Blue
      case 'live': return '#EF4444'; // Red
      case 'completed': return '#10B981'; // Green
      case 'cancelled': return '#6B7280'; // Gray
      case 'postponed': return '#F59E0B'; // Yellow
      default: return '#6B7280';
    }
  }

  getGameTypeColor(type: Game['type']): string {
    switch (type) {
      case 'league': return '#3B82F6'; // Blue
      case 'tournament': return '#F59E0B'; // Gold
      case 'friendly': return '#8B5CF6'; // Purple
      case 'match': return '#10B981'; // Green
      case 'training': return '#6B7280'; // Gray
      default: return '#6B7280';
    }
  }

  formatGameScore(homeScore: number, awayScore?: number): string {
    if (awayScore === undefined) return `${homeScore}`;
    return `${homeScore} - ${awayScore}`;
  }

  formatGameDateTime(dateString: string): {
    date: string;
    time: string;
    isToday: boolean;
    isTomorrow: boolean;
  } {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isToday,
      isTomorrow,
    };
  }

  calculateGameDuration(startTime?: string, endTime?: string): number | null {
    if (!startTime || !endTime) return null;

    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMs = end.getTime() - start.getTime();
    return Math.round(durationMs / (1000 * 60)); // minutes
  }

  getPlayerPosition(playerStats: PlayerGameStats): string {
    if (playerStats.position) return playerStats.position;
    if (playerStats.statistics.goals > 0) return 'Forward';
    if (playerStats.statistics.assists > 0) return 'Midfielder';
    if (playerStats.statistics.tackles > 0) return 'Defender';
    return 'Player';
  }

  formatPlayerRating(rating?: number): string {
    if (!rating) return 'N/A';
    return rating.toFixed(1);
  }
}

export const matchdayService = new MatchdayService();