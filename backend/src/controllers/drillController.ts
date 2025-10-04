import { Request, Response } from 'express';
import { DrillService, DrillFilter } from '../services/drillService';
import { AuthMiddleware, AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export class DrillController {
  private drillService: DrillService;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.drillService = new DrillService();
    this.authMiddleware = new AuthMiddleware();
  }

  /**
   * Get all drills with optional filtering
   */
  getDrills = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        category,
        skillLevel,
        ageGroup,
        minDuration,
        maxDuration,
        tags,
        search,
        page = '1',
        limit = '20'
      } = req.query;

      const filter: DrillFilter = {};

      if (category) filter.category = category as string;
      if (skillLevel) filter.skillLevel = skillLevel as 'beginner' | 'intermediate' | 'advanced';
      if (ageGroup) filter.ageGroup = ageGroup as string;
      if (minDuration) filter.minDuration = parseInt(minDuration as string);
      if (maxDuration) filter.maxDuration = parseInt(maxDuration as string);
      if (search) filter.search = search as string;
      if (tags) filter.tags = (tags as string).split(',');

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);

      const drills = await this.drillService.getDrills(filter);

      // Simple pagination
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedDrills = drills.slice(startIndex, endIndex);

      res.json({
        drills: paginatedDrills,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(drills.length / limitNum),
          totalDrills: drills.length,
          hasNext: endIndex < drills.length,
          hasPrev: startIndex > 0
        }
      });
    } catch (error) {
      logger.error('Error getting drills:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get drill by ID
   */
  getDrillById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({ error: 'Drill ID is required' });
        return;
      }

      const drill = await this.drillService.getDrillById(id);

      if (!drill) {
        res.status(404).json({ error: 'Drill not found' });
        return;
      }

      res.json({ drill });
    } catch (error) {
      logger.error('Error getting drill by ID:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get drills by category
   */
  getDrillsByCategory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { category } = req.params;

      if (!category) {
        res.status(400).json({ error: 'Category is required' });
        return;
      }

      const drills = await this.drillService.getDrillsByCategory(category);
      res.json({ drills, category });
    } catch (error) {
      logger.error('Error getting drills by category:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get drills by skill level
   */
  getDrillsBySkillLevel = async (req: Request, res: Response): Promise<void> => {
    try {
      const { skillLevel } = req.params;

      if (!skillLevel || !['beginner', 'intermediate', 'advanced'].includes(skillLevel)) {
        res.status(400).json({ error: 'Valid skill level is required (beginner, intermediate, advanced)' });
        return;
      }

      const drills = await this.drillService.getDrillsBySkillLevel(skillLevel as 'beginner' | 'intermediate' | 'advanced');
      res.json({ drills, skillLevel });
    } catch (error) {
      logger.error('Error getting drills by skill level:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get available categories
   */
  getCategories = async (req: Request, res: Response): Promise<void> => {
    try {
      const categories = await this.drillService.getCategories();
      res.json({ categories });
    } catch (error) {
      logger.error('Error getting categories:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get available tags
   */
  getTags = async (req: Request, res: Response): Promise<void> => {
    try {
      const tags = await this.drillService.getTags();
      res.json({ tags });
    } catch (error) {
      logger.error('Error getting tags:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Create a new drill (Coach only)
   */
  createDrill = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      // Only coaches can create drills
      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can create drills' });
        return;
      }

      const drillData = req.body;

      // Validate required fields
      const requiredFields = ['name', 'description', 'category', 'skillLevel', 'durationMinutes', 'minPlayers'];
      const missingFields = requiredFields.filter(field => !drillData[field]);

      if (missingFields.length > 0) {
        res.status(400).json({
          error: 'Missing required fields',
          missingFields
        });
        return;
      }

      // Validate skill level
      if (!['beginner', 'intermediate', 'advanced'].includes(drillData.skillLevel)) {
        res.status(400).json({ error: 'Invalid skill level' });
        return;
      }

      const newDrill = await this.drillService.createDrill({
        ...drillData,
        createdBy: req.user.id,
        tags: drillData.tags || [],
        equipmentNeeded: drillData.equipmentNeeded || [],
        isPublic: drillData.isPublic || false
      });

      res.status(201).json({
        message: 'Drill created successfully',
        drill: newDrill
      });
    } catch (error) {
      logger.error('Error creating drill:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Update a drill (Coach only)
   */
  updateDrill = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can update drills' });
        return;
      }

      const { id } = req.params;
      const updates = req.body;

      if (!id) {
        res.status(400).json({ error: 'Drill ID is required' });
        return;
      }

      const updatedDrill = await this.drillService.updateDrill(id, updates);

      if (!updatedDrill) {
        res.status(404).json({ error: 'Drill not found' });
        return;
      }

      res.json({
        message: 'Drill updated successfully',
        drill: updatedDrill
      });
    } catch (error) {
      logger.error('Error updating drill:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Delete a drill (Coach only)
   */
  deleteDrill = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can delete drills' });
        return;
      }

      const { id } = req.params;

      if (!id) {
        res.status(400).json({ error: 'Drill ID is required' });
        return;
      }

      const deleted = await this.drillService.deleteDrill(id);

      if (!deleted) {
        res.status(404).json({ error: 'Drill not found' });
        return;
      }

      res.json({ message: 'Drill deleted successfully' });
    } catch (error) {
      logger.error('Error deleting drill:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get AI-recommended drills for a player
   */
  getRecommendedDrills = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { playerId } = req.params;
      const { skillGoals, currentSkillLevel, availableTime } = req.query;

      if (!playerId) {
        res.status(400).json({ error: 'Player ID is required' });
        return;
      }

      // Parse skill goals array
      let parsedSkillGoals: string[] = [];
      if (skillGoals) {
        try {
          parsedSkillGoals = typeof skillGoals === 'string' ? JSON.parse(skillGoals) : skillGoals;
        } catch (error) {
          res.status(400).json({ error: 'Invalid skill goals format' });
          return;
        }
      }

      const skillLevel = currentSkillLevel as 'beginner' | 'intermediate' | 'advanced' || 'beginner';
      const time = availableTime ? parseInt(availableTime as string) : 60;

      const recommendedDrills = await this.drillService.getRecommendedDrills(
        playerId,
        parsedSkillGoals,
        skillLevel,
        time
      );

      res.json({
        recommendations: recommendedDrills,
        playerId,
        skillGoals: parsedSkillGoals,
        skillLevel,
        availableTime: time
      });
    } catch (error) {
      logger.error('Error getting recommended drills:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}