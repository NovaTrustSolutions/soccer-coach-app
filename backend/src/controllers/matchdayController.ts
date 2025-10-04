import { Request, Response } from 'express';
import { MatchdayService } from '../services/matchdayService';
import { AuthMiddleware, AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export class MatchdayController {
  private matchdayService: MatchdayService;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.matchdayService = new MatchdayService();
    this.authMiddleware = new AuthMiddleware();
  }

  /**
   * Get all formations
   */
  getFormations = async (req: Request, res: Response): Promise<void> => {
    try {
      const formations = await this.matchdayService.getFormations();
      res.json({ formations });
    } catch (error) {
      logger.error('Error getting formations:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get formation by ID
   */
  getFormationById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({ error: 'Formation ID is required' });
        return;
      }

      const formation = await this.matchdayService.getFormationById(id);

      if (!formation) {
        res.status(404).json({ error: 'Formation not found' });
        return;
      }

      res.json({ formation });
    } catch (error) {
      logger.error('Error getting formation by ID:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get formations by style
   */
  getFormationsByStyle = async (req: Request, res: Response): Promise<void> => {
    try {
      const { style } = req.params;

      if (!style || !['attacking', 'balanced', 'defensive'].includes(style)) {
        res.status(400).json({ error: 'Valid style is required (attacking, balanced, defensive)' });
        return;
      }

      const formations = await this.matchdayService.getFormationsByStyle(style as 'attacking' | 'balanced' | 'defensive');
      res.json({ formations, style });
    } catch (error) {
      logger.error('Error getting formations by style:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get tactical board for team
   */
  getTacticalBoard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { teamId } = req.params;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      const tacticalBoard = await this.matchdayService.getTacticalBoard(teamId);

      if (!tacticalBoard) {
        res.status(404).json({ error: 'Tactical board not found' });
        return;
      }

      res.json({ tacticalBoard });
    } catch (error) {
      logger.error('Error getting tactical board:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Save tactical board (Coach only)
   */
  saveTacticalBoard = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can manage tactical boards' });
        return;
      }

      const { teamId } = req.params;
      const boardData = req.body;

      if (!teamId || !boardData.name || !boardData.formation) {
        res.status(400).json({ error: 'Team ID, name, and formation are required' });
        return;
      }

      const tacticalBoard = await this.matchdayService.saveTacticalBoard({
        ...boardData,
        teamId,
        createdBy: req.user.id
      });

      res.json({
        message: 'Tactical board saved successfully',
        tacticalBoard
      });
    } catch (error) {
      logger.error('Error saving tactical board:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get lineup for game
   */
  getLineup = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        res.status(400).json({ error: 'Game ID is required' });
        return;
      }

      const lineup = await this.matchdayService.getLineup(gameId);

      if (!lineup) {
        res.status(404).json({ error: 'Lineup not found' });
        return;
      }

      res.json({ lineup });
    } catch (error) {
      logger.error('Error getting lineup:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Save lineup (Coach only)
   */
  saveLineup = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can manage lineups' });
        return;
      }

      const { gameId } = req.params;
      const lineupData = req.body;

      if (!gameId || !lineupData.teamId || !lineupData.formation || !lineupData.starters) {
        res.status(400).json({ error: 'Game ID, team ID, formation, and starters are required' });
        return;
      }

      const lineup = await this.matchdayService.saveLineup({
        ...lineupData,
        gameId,
        createdBy: req.user.id
      });

      res.json({
        message: 'Lineup saved successfully',
        lineup
      });
    } catch (error) {
      logger.error('Error saving lineup:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Record game event (Coach only)
   */
  recordGameEvent = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can record game events' });
        return;
      }

      const { gameId } = req.params;
      const eventData = req.body;

      if (!gameId || !eventData.type || !eventData.teamId) {
        res.status(400).json({ error: 'Game ID, event type, and team ID are required' });
        return;
      }

      const validEventTypes = ['goal', 'assist', 'substitution', 'yellow_card', 'red_card', 'injury', 'timeout'];
      if (!validEventTypes.includes(eventData.type)) {
        res.status(400).json({ error: 'Invalid event type' });
        return;
      }

      const gameEvent = await this.matchdayService.recordGameEvent({
        ...eventData,
        gameId
      });

      res.status(201).json({
        message: 'Game event recorded successfully',
        event: gameEvent
      });
    } catch (error) {
      logger.error('Error recording game event:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get game events
   */
  getGameEvents = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        res.status(400).json({ error: 'Game ID is required' });
        return;
      }

      const events = await this.matchdayService.getGameEvents(gameId);
      res.json({ events, gameId });
    } catch (error) {
      logger.error('Error getting game events:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get game statistics
   */
  getGameStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        res.status(400).json({ error: 'Game ID is required' });
        return;
      }

      const stats = await this.matchdayService.getGameStats(gameId);

      if (!stats) {
        res.status(404).json({ error: 'Game stats not found' });
        return;
      }

      res.json({ stats });
    } catch (error) {
      logger.error('Error getting game stats:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Make substitution (Coach only)
   */
  makeSubstitution = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can make substitutions' });
        return;
      }

      const { gameId } = req.params;
      const { playerOutId, playerInId, position, minute } = req.body;

      if (!gameId || !playerOutId || !playerInId || !position || minute === undefined) {
        res.status(400).json({
          error: 'Game ID, player out, player in, position, and minute are required'
        });
        return;
      }

      const substitutionEvent = await this.matchdayService.makeSubstitution(
        gameId,
        playerOutId,
        playerInId,
        position,
        minute
      );

      res.json({
        message: 'Substitution made successfully',
        event: substitutionEvent
      });
    } catch (error) {
      logger.error('Error making substitution:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get game summary (lineup, events, stats, tactical board)
   */
  getGameSummary = async (req: Request, res: Response): Promise<void> => {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        res.status(400).json({ error: 'Game ID is required' });
        return;
      }

      const summary = await this.matchdayService.getGameSummary(gameId);
      res.json({ summary });
    } catch (error) {
      logger.error('Error getting game summary:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}