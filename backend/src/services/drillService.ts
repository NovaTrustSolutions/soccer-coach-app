import { logger } from '../utils/logger';

export interface Drill {
  id: string;
  name: string;
  description: string;
  instructions?: string;
  category: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  ageGroup?: string;
  durationMinutes: number;
  minPlayers: number;
  maxPlayers?: number;
  equipmentNeeded: string[];
  videoUrl?: string;
  diagramUrl?: string;
  tags: string[];
  createdBy?: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DrillFilter {
  category?: string;
  skillLevel?: string;
  ageGroup?: string;
  minDuration?: number;
  maxDuration?: number;
  tags?: string[];
  search?: string;
}

export class DrillService {
  // Mock drill library - in a real app, this would come from the database
  private drills: Drill[] = [
    {
      id: 'drill_1',
      name: 'Basic Passing Drill',
      description: 'Fundamental passing technique focusing on accuracy and weight of pass',
      instructions: 'Players pair up and pass back and forth, focusing on proper technique',
      category: 'passing',
      skillLevel: 'beginner',
      ageGroup: 'U8-U12',
      durationMinutes: 15,
      minPlayers: 2,
      maxPlayers: 20,
      equipmentNeeded: ['soccer balls', 'cones'],
      tags: ['passing', 'fundamentals', 'technique'],
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'drill_2',
      name: 'Shooting Under Pressure',
      description: 'Shooting drill that simulates game-like pressure situations',
      instructions: 'Players dribble through cones then shoot on goal with defender pressure',
      category: 'shooting',
      skillLevel: 'intermediate',
      ageGroup: 'U10-U14',
      durationMinutes: 20,
      minPlayers: 4,
      maxPlayers: 12,
      equipmentNeeded: ['soccer balls', 'cones', 'goal'],
      tags: ['shooting', 'pressure', 'finishing'],
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'drill_3',
      name: 'Team Communication Circuit',
      description: 'Drill focused on improving team communication and awareness',
      instructions: 'Players must call for the ball and communicate positions while maintaining possession',
      category: 'teamwork',
      skillLevel: 'intermediate',
      ageGroup: 'U10-U16',
      durationMinutes: 25,
      minPlayers: 6,
      maxPlayers: 16,
      equipmentNeeded: ['soccer balls', 'cones', 'vests'],
      tags: ['communication', 'teamwork', 'awareness'],
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'drill_4',
      name: 'Advanced First Touch',
      description: 'Technical drill focusing on first touch and ball control',
      instructions: 'Players receive passes and control with one touch, setting up for next action',
      category: 'ball_control',
      skillLevel: 'advanced',
      ageGroup: 'U12-U18',
      durationMinutes: 20,
      minPlayers: 4,
      maxPlayers: 14,
      equipmentNeeded: ['soccer balls', 'cones'],
      tags: ['first_touch', 'technique', 'control'],
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'drill_5',
      name: 'Defensive Positioning',
      description: 'Defensive drill teaching proper positioning and marking',
      instructions: 'Defenders learn to mark attackers and maintain defensive shape',
      category: 'defense',
      skillLevel: 'intermediate',
      ageGroup: 'U10-U16',
      durationMinutes: 18,
      minPlayers: 6,
      maxPlayers: 16,
      equipmentNeeded: ['cones', 'vests'],
      tags: ['defense', 'positioning', 'marking'],
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  /**
   * Get all drills with optional filtering
   */
  async getDrills(filter?: DrillFilter): Promise<Drill[]> {
    try {
      let filteredDrills = [...this.drills];

      if (filter) {
        if (filter.category) {
          filteredDrills = filteredDrills.filter(d => d.category === filter.category);
        }

        if (filter.skillLevel) {
          filteredDrills = filteredDrills.filter(d => d.skillLevel === filter.skillLevel);
        }

        if (filter.ageGroup) {
          filteredDrills = filteredDrills.filter(d => d.ageGroup?.includes(filter.ageGroup!));
        }

        if (filter.minDuration) {
          filteredDrills = filteredDrills.filter(d => d.durationMinutes >= filter.minDuration!);
        }

        if (filter.maxDuration) {
          filteredDrills = filteredDrills.filter(d => d.durationMinutes <= filter.maxDuration!);
        }

        if (filter.search) {
          const searchTerm = filter.search.toLowerCase();
          filteredDrills = filteredDrills.filter(d =>
            d.name.toLowerCase().includes(searchTerm) ||
            d.description.toLowerCase().includes(searchTerm) ||
            d.tags.some(tag => tag.toLowerCase().includes(searchTerm))
          );
        }

        if (filter.tags && filter.tags.length > 0) {
          filteredDrills = filteredDrills.filter(d =>
            filter.tags!.some(tag => d.tags.includes(tag))
          );
        }
      }

      logger.info(`Retrieved ${filteredDrills.length} drills`);
      return filteredDrills;
    } catch (error) {
      logger.error('Error getting drills:', error);
      throw error;
    }
  }

  /**
   * Get drill by ID
   */
  async getDrillById(id: string): Promise<Drill | null> {
    try {
      const drill = this.drills.find(d => d.id === id);
      if (drill) {
        logger.info(`Retrieved drill: ${drill.name}`);
      }
      return drill || null;
    } catch (error) {
      logger.error('Error getting drill by ID:', error);
      throw error;
    }
  }

  /**
   * Get drills by category
   */
  async getDrillsByCategory(category: string): Promise<Drill[]> {
    try {
      const drills = this.drills.filter(d => d.category === category);
      logger.info(`Retrieved ${drills.length} drills for category: ${category}`);
      return drills;
    } catch (error) {
      logger.error('Error getting drills by category:', error);
      throw error;
    }
  }

  /**
   * Get drills by skill level
   */
  async getDrillsBySkillLevel(skillLevel: 'beginner' | 'intermediate' | 'advanced'): Promise<Drill[]> {
    try {
      const drills = this.drills.filter(d => d.skillLevel === skillLevel);
      logger.info(`Retrieved ${drills.length} drills for skill level: ${skillLevel}`);
      return drills;
    } catch (error) {
      logger.error('Error getting drills by skill level:', error);
      throw error;
    }
  }

  /**
   * Get unique categories
   */
  async getCategories(): Promise<string[]> {
    try {
      const categories = [...new Set(this.drills.map(d => d.category))];
      logger.info(`Retrieved ${categories.length} categories`);
      return categories;
    } catch (error) {
      logger.error('Error getting categories:', error);
      throw error;
    }
  }

  /**
   * Get unique tags
   */
  async getTags(): Promise<string[]> {
    try {
      const allTags = this.drills.flatMap(d => d.tags);
      const uniqueTags = [...new Set(allTags)];
      logger.info(`Retrieved ${uniqueTags.length} unique tags`);
      return uniqueTags;
    } catch (error) {
      logger.error('Error getting tags:', error);
      throw error;
    }
  }

  /**
   * Create a new drill
   */
  async createDrill(drillData: Omit<Drill, 'id' | 'createdAt' | 'updatedAt'>): Promise<Drill> {
    try {
      const newDrill: Drill = {
        ...drillData,
        id: `drill_${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.drills.push(newDrill);
      logger.info(`Created new drill: ${newDrill.name}`);
      return newDrill;
    } catch (error) {
      logger.error('Error creating drill:', error);
      throw error;
    }
  }

  /**
   * Update an existing drill
   */
  async updateDrill(id: string, updates: Partial<Drill>): Promise<Drill | null> {
    try {
      const drillIndex = this.drills.findIndex(d => d.id === id);
      if (drillIndex === -1) {
        return null;
      }

      this.drills[drillIndex] = {
        ...this.drills[drillIndex],
        ...updates,
        updatedAt: new Date()
      };

      logger.info(`Updated drill: ${this.drills[drillIndex].name}`);
      return this.drills[drillIndex];
    } catch (error) {
      logger.error('Error updating drill:', error);
      throw error;
    }
  }

  /**
   * Delete a drill
   */
  async deleteDrill(id: string): Promise<boolean> {
    try {
      const initialLength = this.drills.length;
      this.drills = this.drills.filter(d => d.id !== id);

      const deleted = this.drills.length < initialLength;
      if (deleted) {
        logger.info(`Deleted drill with ID: ${id}`);
      }
      return deleted;
    } catch (error) {
      logger.error('Error deleting drill:', error);
      throw error;
    }
  }

  /**
   * Get AI-recommended drills based on player stats and goals
   */
  async getRecommendedDrills(
    playerId: string,
    skillGoals: string[],
    currentSkillLevel: string,
    availableTime: number
  ): Promise<Drill[]> {
    try {
      // Simple recommendation algorithm - in a real app, this would use ML
      let recommendedDrills = this.drills.filter(d =>
        skillGoals.some(goal => d.category.includes(goal.toLowerCase()) ||
                               d.tags.some(tag => goal.toLowerCase().includes(tag)))
      );

      // Filter by skill level
      if (currentSkillLevel === 'beginner') {
        recommendedDrills = recommendedDrills.filter(d => d.skillLevel === 'beginner');
      } else if (currentSkillLevel === 'intermediate') {
        recommendedDrills = recommendedDrills.filter(d =>
          d.skillLevel === 'beginner' || d.skillLevel === 'intermediate'
        );
      }
      // Advanced players can do all drills

      // Filter by available time
      recommendedDrills = recommendedDrills.filter(d => d.durationMinutes <= availableTime);

      // Sort by relevance and duration
      recommendedDrills.sort((a, b) => {
        const aScore = a.tags.length + (a.durationMinutes <= availableTime ? 1 : 0);
        const bScore = b.tags.length + (b.durationMinutes <= availableTime ? 1 : 0);
        return bScore - aScore;
      });

      logger.info(`Generated ${recommendedDrills.length} drill recommendations for player ${playerId}`);
      return recommendedDrills.slice(0, 5); // Return top 5 recommendations
    } catch (error) {
      logger.error('Error getting recommended drills:', error);
      throw error;
    }
  }
}