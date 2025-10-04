import { apiService } from './ApiService';

export interface Drill {
  id: string;
  title: string;
  description: string;
  category: 'technical' | 'tactical' | 'physical' | 'goalkeeping';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // in minutes
  minPlayers: number;
  maxPlayers: number;
  equipment: string[];
  instructions: string[];
  tips?: string[];
  videoUrl?: string;
  thumbnailUrl?: string;
  tags: string[];
  rating: {
    average: number;
    count: number;
  };
  createdBy: {
    id: string;
    name: string;
  };
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDrillData {
  title: string;
  description: string;
  category: 'technical' | 'tactical' | 'physical' | 'goalkeeping';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  minPlayers: number;
  maxPlayers: number;
  equipment: string[];
  instructions: string[];
  tips?: string[];
  videoUrl?: string;
  thumbnailUrl?: string;
  tags: string[];
  isPublic: boolean;
}

export interface DrillFilter {
  category?: 'technical' | 'tactical' | 'physical' | 'goalkeeping';
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  duration?: {
    min?: number;
    max?: number;
  };
  minPlayers?: number;
  maxPlayers?: number;
  tags?: string[];
  search?: string;
  rating?: number;
  sortBy?: 'newest' | 'oldest' | 'rating' | 'duration' | 'players';
  sortOrder?: 'asc' | 'desc';
}

export interface DrillRating {
  drillId: string;
  rating: number; // 1-5
  review?: string;
}

export interface DrillStats {
  totalDrills: number;
  averageRating: number;
  totalRatings: number;
  categoryBreakdown: Record<string, number>;
  difficultyBreakdown: Record<string, number>;
}

export class DrillService {
  async getDrills(filter?: DrillFilter): Promise<{
    drills: Drill[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalDrills: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const params = new URLSearchParams();

      if (filter) {
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (typeof value === 'object') {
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
      const endpoint = `/drills${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{
        drills: Drill[];
        pagination: any;
      }>(endpoint);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load drills');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getDrillById(id: string): Promise<Drill> {
    try {
      const response = await apiService.get<{ drill: Drill }>(`/drills/${id}`);

      if (response.success && response.data) {
        return response.data.drill;
      } else {
        throw new Error(response.message || 'Failed to load drill');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getFeaturedDrills(): Promise<{
    drills: Drill[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        drills: Drill[];
        count: number;
      }>('/drills/featured');

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load featured drills');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getDrillsByCategory(category: string): Promise<{
    drills: Drill[];
    category: string;
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        drills: Drill[];
        category: string;
        count: number;
      }>(`/drills/category/${category}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load drills by category');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async createDrill(drillData: CreateDrillData): Promise<Drill> {
    try {
      const response = await apiService.post<{ drill: Drill }>('/drills', drillData);

      if (response.success && response.data) {
        return response.data.drill;
      } else {
        throw new Error(response.message || 'Failed to create drill');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updateDrill(id: string, drillData: Partial<CreateDrillData>): Promise<Drill> {
    try {
      const response = await apiService.put<{ drill: Drill }>(`/drills/${id}`, drillData);

      if (response.success && response.data) {
        return response.data.drill;
      } else {
        throw new Error(response.message || 'Failed to update drill');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async deleteDrill(id: string): Promise<void> {
    try {
      const response = await apiService.delete(`/drills/${id}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete drill');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async rateDrill(ratingData: DrillRating): Promise<void> {
    try {
      const response = await apiService.post(`/drills/${ratingData.drillId}/rate`, {
        rating: ratingData.rating,
        review: ratingData.review,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to rate drill');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getUserDrills(): Promise<{
    drills: Drill[];
    count: number;
  }> {
    try {
      const response = await apiService.get<{
        drills: Drill[];
        count: number;
      }>('/drills/user');

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load user drills');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getDrillStats(): Promise<DrillStats> {
    try {
      const response = await apiService.get<{ stats: DrillStats }>('/drills/stats');

      if (response.success && response.data) {
        return response.data.stats;
      } else {
        throw new Error(response.message || 'Failed to load drill stats');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async searchDrills(query: string): Promise<Drill[]> {
    try {
      const response = await apiService.get<{ drills: Drill[] }>(`/drills/search?q=${encodeURIComponent(query)}`);

      if (response.success && response.data) {
        return response.data.drills;
      } else {
        throw new Error(response.message || 'Failed to search drills');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getRecommendedDrills(playerLevel?: string, preferredCategories?: string[]): Promise<Drill[]> {
    try {
      const params = new URLSearchParams();
      if (playerLevel) params.append('level', playerLevel);
      if (preferredCategories) {
        preferredCategories.forEach(cat => params.append('categories', cat));
      }

      const queryString = params.toString();
      const endpoint = `/drills/recommendations${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{ drills: Drill[] }>(endpoint);

      if (response.success && response.data) {
        return response.data.drills;
      } else {
        throw new Error(response.message || 'Failed to load recommended drills');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  // Utility methods
  getDifficultyColor(difficulty: string): string {
    switch (difficulty) {
      case 'beginner': return '#10B981'; // Green
      case 'intermediate': return '#F59E0B'; // Yellow
      case 'advanced': return '#EF4444'; // Red
      default: return '#6B7280'; // Gray
    }
  }

  getCategoryColor(category: string): string {
    switch (category) {
      case 'technical': return '#3B82F6'; // Blue
      case 'tactical': return '#8B5CF6'; // Purple
      case 'physical': return '#F59E0B'; // Yellow
      case 'goalkeeping': return '#10B981'; // Green
      default: return '#6B7280'; // Gray
    }
  }

  formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  }

  formatPlayerCount(min: number, max: number): string {
    if (min === max) {
      return `${min} player${min !== 1 ? 's' : ''}`;
    }
    return `${min}-${max} players`;
  }
}

export const drillService = new DrillService();