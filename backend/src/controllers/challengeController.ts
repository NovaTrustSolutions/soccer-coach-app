import { Request, Response } from 'express';
import { ChallengeService, ChallengeFilter, CreateChallengeData, ChallengeProgressData } from '../services/challengeService';
import { AuthMiddleware, AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export class ChallengeController {
  private challengeService: ChallengeService;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.challengeService = new ChallengeService();
    this.authMiddleware = new AuthMiddleware();
  }

  /**
   * Get all challenges with optional filtering
   */
  getChallenges = async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        type,
        category,
        status,
        creatorId,
        teamId,
        isPublic,
        featured,
        search,
        difficulty,
        page = '1',
        limit = '20'
      } = req.query;

      const filter: ChallengeFilter = {};

      if (type) filter.type = type as any;
      if (category) filter.category = category as any;
      if (status) filter.status = status as any;
      if (creatorId) filter.creatorId = creatorId as string;
      if (teamId) filter.teamId = teamId as string;
      if (isPublic !== undefined) filter.isPublic = isPublic === 'true';
      if (featured !== undefined) filter.featured = featured === 'true';
      if (search) filter.search = search as string;
      if (difficulty) filter.difficulty = difficulty as 'easy' | 'medium' | 'hard';

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);

      const challenges = await this.challengeService.getChallenges(filter);

      // Simple pagination
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      const paginatedChallenges = challenges.slice(startIndex, endIndex);

      res.json({
        challenges: paginatedChallenges,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(challenges.length / limitNum),
          totalChallenges: challenges.length,
          hasNext: endIndex < challenges.length,
          hasPrev: startIndex > 0
        }
      });
    } catch (error) {
      logger.error('Error getting challenges:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get challenge by ID
   */
  getChallengeById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({ error: 'Challenge ID is required' });
        return;
      }

      const challenge = await this.challengeService.getChallengeById(id);

      if (!challenge) {
        res.status(404).json({ error: 'Challenge not found' });
        return;
      }

      // Get leaderboard for the challenge
      const leaderboard = await this.challengeService.getChallengeLeaderboard(id);

      res.json({
        challenge,
        leaderboard
      });
    } catch (error) {
      logger.error('Error getting challenge by ID:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Create a new challenge
   */
  createChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const challengeData: CreateChallengeData = req.body;

      // Validate required fields
      const requiredFields = ['title', 'description', 'type', 'category', 'rules', 'startDate', 'endDate'];
      const missingFields = requiredFields.filter(field => !challengeData[field as keyof CreateChallengeData]);

      if (missingFields.length > 0) {
        res.status(400).json({
          error: 'Missing required fields',
          missingFields
        });
        return;
      }

      // Validate challenge type and category
      const validTypes = ['individual', 'team', 'global'];
      const validCategories = ['skills', 'fitness', 'team-based', 'seasonal'];

      if (!validTypes.includes(challengeData.type)) {
        res.status(400).json({ error: 'Invalid challenge type' });
        return;
      }

      if (!validCategories.includes(challengeData.category)) {
        res.status(400).json({ error: 'Invalid challenge category' });
        return;
      }

      // Validate dates
      const startDate = new Date(challengeData.startDate);
      const endDate = new Date(challengeData.endDate);

      if (startDate >= endDate) {
        res.status(400).json({ error: 'End date must be after start date' });
        return;
      }

      const newChallenge = await this.challengeService.createChallenge(req.user.id, challengeData);

      res.status(201).json({
        message: 'Challenge created successfully',
        challenge: newChallenge
      });
    } catch (error) {
      logger.error('Error creating challenge:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Join a challenge
   */
  joinChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { challengeId } = req.params;

      if (!challengeId) {
        res.status(400).json({ error: 'Challenge ID is required' });
        return;
      }

      // Check if challenge exists and is joinable
      const challenge = await this.challengeService.getChallengeById(challengeId);
      if (!challenge) {
        res.status(404).json({ error: 'Challenge not found' });
        return;
      }

      if (challenge.status !== 'active') {
        res.status(400).json({ error: 'Challenge is not active' });
        return;
      }

      const participant = await this.challengeService.joinChallenge(challengeId, req.user.id);

      res.json({
        message: 'Successfully joined challenge',
        participant
      });
    } catch (error: any) {
      logger.error('Error joining challenge:', error);
      if (error.message === 'Already participating in this challenge') {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };

  /**
   * Update challenge progress
   */
  updateChallengeProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { challengeId } = req.params;
      const progressData: ChallengeProgressData = req.body;

      if (!challengeId) {
        res.status(400).json({ error: 'Challenge ID is required' });
        return;
      }

      // Validate required fields
      if (progressData.currentValue === undefined || progressData.targetValue === undefined) {
        res.status(400).json({ error: 'Current value and target value are required' });
        return;
      }

      if (progressData.currentValue < 0 || progressData.targetValue <= 0) {
        res.status(400).json({ error: 'Invalid progress values' });
        return;
      }

      const updatedProgress = await this.challengeService.updateChallengeProgress(
        challengeId,
        req.user.id,
        progressData
      );

      res.json({
        message: 'Challenge progress updated successfully',
        progress: updatedProgress
      });
    } catch (error) {
      logger.error('Error updating challenge progress:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get user's active challenges
   */
  getUserActiveChallenges = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const challenges = await this.challengeService.getUserActiveChallenges(req.user.id);

      res.json({
        challenges,
        count: challenges.length
      });
    } catch (error) {
      logger.error('Error getting user active challenges:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get user's challenge progress for a specific challenge
   */
  getUserChallengeProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { challengeId } = req.params;

      if (!challengeId) {
        res.status(400).json({ error: 'Challenge ID is required' });
        return;
      }

      const progress = await this.challengeService.getUserChallengeProgress(challengeId, req.user.id);

      if (!progress) {
        res.status(404).json({ error: 'Challenge progress not found' });
        return;
      }

      res.json({ progress });
    } catch (error) {
      logger.error('Error getting user challenge progress:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get challenge leaderboard
   */
  getChallengeLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { challengeId } = req.params;

      if (!challengeId) {
        res.status(400).json({ error: 'Challenge ID is required' });
        return;
      }

      const leaderboard = await this.challengeService.getChallengeLeaderboard(challengeId);

      res.json({
        leaderboard,
        challengeId,
        totalParticipants: leaderboard.length
      });
    } catch (error) {
      logger.error('Error getting challenge leaderboard:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Leave a challenge
   */
  leaveChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { challengeId } = req.params;

      if (!challengeId) {
        res.status(400).json({ error: 'Challenge ID is required' });
        return;
      }

      // Update participant status to withdrawn
      const { AppDataSource } = require('../database');
      const participantRepo = AppDataSource.getRepository(require('../database/entities/ChallengeParticipant').ChallengeParticipant);

      const result = await participantRepo.update(
        { challengeId, participantId: req.user.id },
        { status: 'withdrawn' }
      );

      if (result.affected === 0) {
        res.status(404).json({ error: 'Challenge participation not found' });
        return;
      }

      res.json({
        message: 'Successfully left challenge'
      });
    } catch (error) {
      logger.error('Error leaving challenge:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get featured challenges
   */
  getFeaturedChallenges = async (req: Request, res: Response): Promise<void> => {
    try {
      const challenges = await this.challengeService.getChallenges({
        featured: true,
        status: 'active'
      });

      res.json({
        challenges: challenges.slice(0, 10), // Limit to 10 featured challenges
        count: challenges.length
      });
    } catch (error) {
      logger.error('Error getting featured challenges:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get challenges by category
   */
  getChallengesByCategory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { category } = req.params;

      const validCategories = ['skills', 'fitness', 'team-based', 'seasonal'];
      if (!validCategories.includes(category)) {
        res.status(400).json({ error: 'Invalid category' });
        return;
      }

      const challenges = await this.challengeService.getChallenges({
        category: category as any,
        status: 'active'
      });

      res.json({
        challenges,
        category,
        count: challenges.length
      });
    } catch (error) {
      logger.error('Error getting challenges by category:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}