import { apiService } from './ApiService';

export interface Team {
  id: string;
  name: string;
  description?: string;
  sport: 'soccer' | 'football' | 'basketball' | 'other';
  ageGroup?: 'u8' | 'u10' | 'u12' | 'u14' | 'u16' | 'u18' | 'adult';
  skillLevel?: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
  maxMembers: number;
  currentMembers: number;
  logo?: string;
  banner?: string;
  colors?: {
    primary: string;
    secondary: string;
  };
  location?: {
    city: string;
    state: string;
    country: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  contactInfo?: {
    email?: string;
    phone?: string;
    website?: string;
  };
  settings: {
    isPublic: boolean;
    allowJoinRequests: boolean;
    requireApproval: boolean;
    memberLimit: number;
  };
  statistics: TeamStatistics;
  createdBy: {
    id: string;
    name: string;
  };
  coaches: TeamMember[];
  players: TeamMember[];
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  role: 'coach' | 'player' | 'assistant_coach' | 'manager';
  position?: string;
  jerseyNumber?: number;
  joinedAt: string;
  status: 'active' | 'inactive' | 'pending';
  avatar?: string;
}

export interface TeamStatistics {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  goalsFor: number;
  goalsAgainst: number;
  averageGoalsPerGame: number;
  winRate: number;
  currentStreak: {
    type: 'win' | 'loss' | 'draw';
    count: number;
  };
  seasonStats: {
    gamesPlayed: number;
    points: number;
    leaguePosition?: number;
  };
}

export interface CreateTeamData {
  name: string;
  description?: string;
  sport?: 'soccer' | 'football' | 'basketball' | 'other';
  ageGroup?: 'u8' | 'u10' | 'u12' | 'u14' | 'u16' | 'u18' | 'adult';
  skillLevel?: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
  maxMembers?: number;
  logo?: string;
  banner?: string;
  colors?: {
    primary: string;
    secondary: string;
  };
  location?: {
    city: string;
    state: string;
    country: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  contactInfo?: {
    email?: string;
    phone?: string;
    website?: string;
  };
  settings?: Partial<Team['settings']>;
}

export interface UpdateTeamData extends Partial<CreateTeamData> {
  statistics?: Partial<TeamStatistics>;
}

export interface TeamFilter {
  sport?: string;
  ageGroup?: string;
  skillLevel?: string;
  location?: {
    city?: string;
    state?: string;
    radius?: number; // in km
  };
  search?: string;
  isPublic?: boolean;
  sortBy?: 'name' | 'members' | 'created' | 'location';
  sortOrder?: 'asc' | 'desc';
}

export interface JoinTeamRequest {
  teamId: string;
  message?: string;
  role?: 'player' | 'coach';
}

export interface TeamInvite {
  id: string;
  teamId: string;
  invitedBy: string;
  inviteeEmail: string;
  role: 'player' | 'coach' | 'assistant_coach' | 'manager';
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  message?: string;
  expiresAt: string;
  createdAt: string;
}

export class TeamService {
  async getTeams(filter?: TeamFilter): Promise<{
    teams: Team[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalTeams: number;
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
      const endpoint = `/teams${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{
        teams: Team[];
        pagination: any;
      }>(endpoint);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load teams');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getTeamById(id: string): Promise<Team> {
    try {
      const response = await apiService.get<{ team: Team }>(`/teams/${id}`);

      if (response.success && response.data) {
        return response.data.team;
      } else {
        throw new Error(response.message || 'Failed to load team');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getCurrentUserTeams(): Promise<{
    teams: Team[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        teams: Team[];
        count: number;
      }>('/teams/user');

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load user teams');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async createTeam(teamData: CreateTeamData): Promise<Team> {
    try {
      const response = await apiService.post<{ team: Team }>('/teams', teamData);

      if (response.success && response.data) {
        return response.data.team;
      } else {
        throw new Error(response.message || 'Failed to create team');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updateTeam(id: string, teamData: UpdateTeamData): Promise<Team> {
    try {
      const response = await apiService.put<{ team: Team }>(`/teams/${id}`, teamData);

      if (response.success && response.data) {
        return response.data.team;
      } else {
        throw new Error(response.message || 'Failed to update team');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async deleteTeam(id: string): Promise<void> {
    try {
      const response = await apiService.delete(`/teams/${id}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete team');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async joinTeam(request: JoinTeamRequest): Promise<void> {
    try {
      const response = await apiService.post(`/teams/${request.teamId}/join`, {
        message: request.message,
        role: request.role,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to join team');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async leaveTeam(teamId: string): Promise<void> {
    try {
      const response = await apiService.post(`/teams/${teamId}/leave`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to leave team');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getTeamMembers(teamId: string): Promise<{
    members: TeamMember[];
    coaches: TeamMember[];
    players: TeamMember[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        members: TeamMember[];
        coaches: TeamMember[];
        players: TeamMember[];
        count: number;
      }>(`/teams/${teamId}/members`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load team members');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updateMemberRole(teamId: string, memberId: string, role: TeamMember['role']): Promise<void> {
    try {
      const response = await apiService.put(`/teams/${teamId}/members/${memberId}/role`, { role });

      if (!response.success) {
        throw new Error(response.message || 'Failed to update member role');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async removeMember(teamId: string, memberId: string): Promise<void> {
    try {
      const response = await apiService.delete(`/teams/${teamId}/members/${memberId}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to remove member');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getTeamInvites(teamId: string): Promise<{
    invites: TeamInvite[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        invites: TeamInvite[];
        count: number;
      }>(`/teams/${teamId}/invites`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load team invites');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async sendTeamInvite(teamId: string, inviteData: {
    email: string;
    role: TeamInvite['role'];
    message?: string;
  }): Promise<TeamInvite> {
    try {
      const response = await apiService.post<{ invite: TeamInvite }>(`/teams/${teamId}/invites`, inviteData);

      if (response.success && response.data) {
        return response.data.invite;
      } else {
        throw new Error(response.message || 'Failed to send team invite');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async respondToInvite(inviteId: string, accept: boolean): Promise<void> {
    try {
      const response = await apiService.post(`/teams/invites/${inviteId}/respond`, { accept });

      if (!response.success) {
        throw new Error(response.message || 'Failed to respond to invite');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getTeamStatistics(teamId: string): Promise<TeamStatistics> {
    try {
      const response = await apiService.get<{ statistics: TeamStatistics }>(`/teams/${teamId}/statistics`);

      if (response.success && response.data) {
        return response.data.statistics;
      } else {
        throw new Error(response.message || 'Failed to load team statistics');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updateTeamStatistics(teamId: string, statistics: Partial<TeamStatistics>): Promise<void> {
    try {
      const response = await apiService.put(`/teams/${teamId}/statistics`, statistics);

      if (!response.success) {
        throw new Error(response.message || 'Failed to update team statistics');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async searchTeams(query: string): Promise<Team[]> {
    try {
      const response = await apiService.get<{ teams: Team[] }>(`/teams/search?q=${encodeURIComponent(query)}`);

      if (response.success && response.data) {
        return response.data.teams;
      } else {
        throw new Error(response.message || 'Failed to search teams');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  // Utility methods
  getRoleColor(role: TeamMember['role']): string {
    switch (role) {
      case 'coach': return '#EF4444'; // Red
      case 'assistant_coach': return '#F59E0B'; // Yellow
      case 'manager': return '#8B5CF6'; // Purple
      case 'player': return '#3B82F6'; // Blue
      default: return '#6B7280'; // Gray
    }
  }

  formatMemberCount(current: number, max: number): string {
    return `${current}/${max} members`;
  }

  calculateWinRate(wins: number, totalGames: number): number {
    if (totalGames === 0) return 0;
    return Math.round((wins / totalGames) * 100);
  }

  getSkillLevelColor(level?: string): string {
    switch (level) {
      case 'beginner': return '#10B981'; // Green
      case 'intermediate': return '#F59E0B'; // Yellow
      case 'advanced': return '#3B82F6'; // Blue
      case 'competitive': return '#EF4444'; // Red
      default: return '#6B7280'; // Gray
    }
  }

  getAgeGroupDisplayName(ageGroup?: string): string {
    switch (ageGroup) {
      case 'u8': return 'Under 8';
      case 'u10': return 'Under 10';
      case 'u12': return 'Under 12';
      case 'u14': return 'Under 14';
      case 'u16': return 'Under 16';
      case 'u18': return 'Under 18';
      case 'adult': return 'Adult';
      default: return 'All Ages';
    }
  }
}

export const teamService = new TeamService();