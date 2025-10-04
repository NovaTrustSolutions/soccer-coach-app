import { Request, Response } from 'express';
import { ProgressService } from '../services/progressService';
import { AuthMiddleware, AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export class ProgressController {
  private progressService: ProgressService;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.progressService = new ProgressService();
    this.authMiddleware = new AuthMiddleware();
  }

  /**
   * Record skill assessment (Coach only)
   */
  recordSkillAssessment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can record assessments' });
        return;
      }

      const { playerId } = req.params;
      const { skillCategory, previousLevel, newLevel, notes, gameId, practiceId, improvementAreas, strengths, nextSteps } = req.body;

      if (!playerId || !skillCategory || previousLevel === undefined || newLevel === undefined) {
        res.status(400).json({ error: 'Player ID, skill category, previous level, and new level are required' });
        return;
      }

      if (newLevel < 1 || newLevel > 5) {
        res.status(400).json({ error: 'Skill level must be between 1 and 5' });
        return;
      }

      const assessment = await this.progressService.recordSkillAssessment({
        playerId,
        assessedBy: req.user.id,
        skillCategory,
        previousLevel,
        newLevel,
        notes,
        gameId,
        practiceId,
        improvementAreas: improvementAreas || [],
        strengths: strengths || [],
        nextSteps: nextSteps || []
      });

      res.status(201).json({
        message: 'Skill assessment recorded successfully',
        assessment
      });
    } catch (error) {
      logger.error('Error recording skill assessment:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get player skill assessments
   */
  getPlayerAssessments = async (req: Request, res: Response): Promise<void> => {
    try {
      const { playerId } = req.params;

      if (!playerId) {
        res.status(400).json({ error: 'Player ID is required' });
        return;
      }

      const assessments = await this.progressService.getPlayerAssessments(playerId);
      res.json({ assessments, playerId });
    } catch (error) {
      logger.error('Error getting player assessments:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Generate progress report for player
   */
  generateProgressReport = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach' && req.user.role !== 'parent') {
        res.status(403).json({ error: 'Only coaches and parents can view progress reports' });
        return;
      }

      const { playerId } = req.params;
      const { startDate, endDate } = req.query;

      if (!playerId || !startDate || !endDate) {
        res.status(400).json({ error: 'Player ID, start date, and end date are required' });
        return;
      }

      const report = await this.progressService.generateProgressReport(
        playerId,
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.json({ report });
    } catch (error) {
      logger.error('Error generating progress report:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get AI recommendations for player
   */
  getAIRecommendations = async (req: Request, res: Response): Promise<void> => {
    try {
      const { playerId } = req.params;

      if (!playerId) {
        res.status(400).json({ error: 'Player ID is required' });
        return;
      }

      const recommendations = await this.progressService.getAIRecommendations(playerId);

      if (!recommendations) {
        res.status(404).json({ error: 'No AI recommendations found for this player' });
        return;
      }

      res.json({ recommendations });
    } catch (error) {
      logger.error('Error getting AI recommendations:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get player progress trends
   */
  getPlayerProgressTrends = async (req: Request, res: Response): Promise<void> => {
    try {
      const { playerId } = req.params;
      const { days = '30' } = req.query;

      if (!playerId) {
        res.status(400).json({ error: 'Player ID is required' });
        return;
      }

      const trends = await this.progressService.getPlayerProgressTrends(
        playerId,
        parseInt(days as string)
      );

      res.json({ trends, playerId, periodDays: parseInt(days as string) });
    } catch (error) {
      logger.error('Error getting player progress trends:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Compare player with team average
   */
  compareWithTeamAverage = async (req: Request, res: Response): Promise<void> => {
    try {
      const { playerId } = req.params;

      if (!playerId) {
        res.status(400).json({ error: 'Player ID is required' });
        return;
      }

      const comparison = await this.progressService.compareWithTeamAverage(playerId);
      res.json({ comparison });
    } catch (error) {
      logger.error('Error comparing with team average:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}