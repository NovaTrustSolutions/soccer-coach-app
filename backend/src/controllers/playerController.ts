import { Request, Response } from 'express';
import { PlayerService, PlayerFilter } from '../services/playerService';
import { AuthMiddleware, AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export class PlayerController {
  private playerService: PlayerService;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.playerService = new PlayerService();
    this.authMiddleware = new AuthMiddleware();
  }

  /**
   * Get all players with optional filtering
   */
  getPlayers = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        teamId,
        skillLevel,
        position,
        isActive,
        search,
        page = '1',
        limit = '20'
      } = req.query;

      const filter: PlayerFilter = {};

      if (teamId) filter.teamId = teamId as string;
      if (skillLevel) filter.skillLevel = skillLevel as 'beginner' | 'intermediate' | 'advanced';
      if (position) filter.position = position as string;
      if (isActive !== undefined) filter.isActive = isActive === 'true';
      if (search) filter.search = search as string;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);

      const players = await this.playerService.getPlayers(filter);

      // Simple pagination
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedPlayers = players.slice(startIndex, endIndex);

      res.json({
        players: paginatedPlayers,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(players.length / limitNum),
          totalPlayers: players.length,
          hasNext: endIndex < players.length,
          hasPrev: startIndex > 0
        }
      });
    } catch (error) {
      logger.error('Error getting players:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get player by ID
   */
  getPlayerById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({ error: 'Player ID is required' });
        return;
      }

      const player = await this.playerService.getPlayerById(id);

      if (!player) {
        res.status(404).json({ error: 'Player not found' });
        return;
      }

      // Get player stats as well
      const stats = await this.playerService.getPlayerStats(id);

      res.json({
        player,
        stats: stats || undefined
      });
    } catch (error) {
      logger.error('Error getting player by ID:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get player statistics
   */
  getPlayerStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const { playerId } = req.params;

      if (!playerId) {
        res.status(400).json({ error: 'Player ID is required' });
        return;
      }

      const stats = await this.playerService.getPlayerStats(playerId);

      if (!stats) {
        res.status(404).json({ error: 'Player stats not found' });
        return;
      }

      res.json({ stats });
    } catch (error) {
      logger.error('Error getting player stats:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get players by team
   */
  getPlayersByTeam = async (req: Request, res: Response): Promise<void> => {
    try {
      const { teamId } = req.params;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      const players = await this.playerService.getPlayersByTeam(teamId);
      res.json({ players, teamId });
    } catch (error) {
      logger.error('Error getting players by team:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get players by skill level
   */
  getPlayersBySkillLevel = async (req: Request, res: Response): Promise<void> => {
    try {
      const { skillLevel } = req.params;

      if (!skillLevel || !['beginner', 'intermediate', 'advanced'].includes(skillLevel)) {
        res.status(400).json({ error: 'Valid skill level is required (beginner, intermediate, advanced)' });
        return;
      }

      const players = await this.playerService.getPlayersBySkillLevel(skillLevel as 'beginner' | 'intermediate' | 'advanced');
      res.json({ players, skillLevel });
    } catch (error) {
      logger.error('Error getting players by skill level:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get team statistics summary
   */
  getTeamStatsSummary = async (req: Request, res: Response): Promise<void> => {
    try {
      const { teamId } = req.params;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      const summary = await this.playerService.getTeamStatsSummary(teamId);
      res.json({ summary, teamId });
    } catch (error) {
      logger.error('Error getting team stats summary:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Update player stats after a game (Coach only)
   */
  updatePlayerStats = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can update player stats' });
        return;
      }

      const { playerId } = req.params;
      const { goals, assists, minutesPlayed, rating } = req.body;

      if (!playerId) {
        res.status(400).json({ error: 'Player ID is required' });
        return;
      }

      if (goals === undefined || assists === undefined || minutesPlayed === undefined || rating === undefined) {
        res.status(400).json({ error: 'Goals, assists, minutes played, and rating are required' });
        return;
      }

      const updatedStats = await this.playerService.updatePlayerStats(playerId, {
        goals,
        assists,
        minutesPlayed,
        rating
      });

      if (!updatedStats) {
        res.status(404).json({ error: 'Player not found' });
        return;
      }

      res.json({
        message: 'Player stats updated successfully',
        stats: updatedStats
      });
    } catch (error) {
      logger.error('Error updating player stats:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Update player skill progress (Coach only)
   */
  updatePlayerSkillProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can update skill progress' });
        return;
      }

      const { playerId } = req.params;
      const { skillCategory, newLevel, notes } = req.body;

      if (!playerId || !skillCategory || newLevel === undefined) {
        res.status(400).json({ error: 'Player ID, skill category, and new level are required' });
        return;
      }

      if (newLevel < 1 || newLevel > 5) {
        res.status(400).json({ error: 'Skill level must be between 1 and 5' });
        return;
      }

      const updatedStats = await this.playerService.updatePlayerSkillProgress(
        playerId,
        skillCategory,
        newLevel,
        notes
      );

      if (!updatedStats) {
        res.status(404).json({ error: 'Player not found' });
        return;
      }

      res.json({
        message: 'Player skill progress updated successfully',
        stats: updatedStats
      });
    } catch (error) {
      logger.error('Error updating player skill progress:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Award badge to player (Coach only)
   */
  awardBadge = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can award badges' });
        return;
      }

      const { playerId } = req.params;
      const { badgeId, badgeName } = req.body;

      if (!playerId || !badgeId || !badgeName) {
        res.status(400).json({ error: 'Player ID, badge ID, and badge name are required' });
        return;
      }

      const updatedStats = await this.playerService.awardBadge(playerId, badgeId, badgeName);

      if (!updatedStats) {
        res.status(404).json({ error: 'Player not found' });
        return;
      }

      res.json({
        message: 'Badge awarded successfully',
        stats: updatedStats
      });
    } catch (error) {
      logger.error('Error awarding badge:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Create a new player (Coach only)
   */
  createPlayer = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can create players' });
        return;
      }

      const playerData = req.body;

      // Validate required fields
      const requiredFields = ['firstName', 'lastName', 'email', 'skillLevel'];
      const missingFields = requiredFields.filter(field => !playerData[field]);

      if (missingFields.length > 0) {
        res.status(400).json({
          error: 'Missing required fields',
          missingFields
        });
        return;
      }

      // Validate skill level
      if (!['beginner', 'intermediate', 'advanced'].includes(playerData.skillLevel)) {
        res.status(400).json({ error: 'Invalid skill level' });
        return;
      }

      const newPlayer = await this.playerService.createPlayer({
        ...playerData,
        isActive: playerData.isActive !== false // Default to true
      });

      res.status(201).json({
        message: 'Player created successfully',
        player: newPlayer
      });
    } catch (error) {
      logger.error('Error creating player:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}