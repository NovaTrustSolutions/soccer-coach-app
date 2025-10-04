import { Repository } from 'typeorm';
import { AppDataSource } from '../database';
import { Challenge, ChallengeType, ChallengeCategory, ChallengeStatus } from '../database/entities/Challenge';
import { ChallengeParticipant } from '../database/entities/ChallengeParticipant';
import { ChallengeProgress } from '../database/entities/ChallengeProgress';
import { ChallengeReward, RewardType } from '../database/entities/ChallengeReward';
import { User } from '../database/entities/User';
import { Team } from '../database/entities/Team';
import { Badge } from '../database/entities/Badge';
import { PlayerBadge } from '../database/entities/PlayerBadge';
import { XPTransaction } from '../database/entities/XPTransaction';
import { PlayerLevel } from '../database/entities/PlayerLevel';
import { logger } from '../utils/logger';

export interface ChallengeFilter {
  type?: ChallengeType;
  category?: ChallengeCategory;
  status?: ChallengeStatus;
  creatorId?: string;
  teamId?: string;
  isPublic?: boolean;
  featured?: boolean;
  search?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface CreateChallengeData {
  title: string;
  description: string;
  type: ChallengeType;
  category: ChallengeCategory;
  rules: {
    targetValue: number;
    metric: string;
    timeframe: number;
    maxParticipants?: number;
  };
  settings?: {
    isPublic?: boolean;
    allowLateJoin?: boolean;
    autoComplete?: boolean;
    notifications?: boolean;
  };
  startDate: Date;
  endDate: Date;
  metadata?: {
    difficulty?: 'easy' | 'medium' | 'hard';
    estimatedDuration?: number;
    tags?: string[];
    iconUrl?: string;
    featured?: boolean;
  };
  rewards?: Array<{
    type: RewardType;
    name: string;
    description?: string;
    rewardData: any;
    triggerCondition: 'completion' | 'milestone' | 'participation' | 'top_performer';
    triggerRules?: any;
    isActive?: boolean;
    maxClaims?: number;
    metadata?: any;
  }>;
}

export interface ChallengeProgressData {
  currentValue: number;
  targetValue: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressData?: any;
  startedAt?: Date;
  completedAt?: Date;
  metadata?: any;
}

export class ChallengeService {
  private challengeRepo: Repository<Challenge>;
  private participantRepo: Repository<ChallengeParticipant>;
  private progressRepo: Repository<ChallengeProgress>;
  private rewardRepo: Repository<ChallengeReward>;
  private userRepo: Repository<User>;
  private teamRepo: Repository<Team>;
  private badgeRepo: Repository<Badge>;
  private playerBadgeRepo: Repository<PlayerBadge>;
  private xpTransactionRepo: Repository<XPTransaction>;
  private playerLevelRepo: Repository<PlayerLevel>;

  constructor() {
    this.challengeRepo = AppDataSource.getRepository(Challenge);
    this.participantRepo = AppDataSource.getRepository(ChallengeParticipant);
    this.progressRepo = AppDataSource.getRepository(ChallengeProgress);
    this.rewardRepo = AppDataSource.getRepository(ChallengeReward);
    this.userRepo = AppDataSource.getRepository(User);
    this.teamRepo = AppDataSource.getRepository(Team);
    this.badgeRepo = AppDataSource.getRepository(Badge);
    this.playerBadgeRepo = AppDataSource.getRepository(PlayerBadge);
    this.xpTransactionRepo = AppDataSource.getRepository(XPTransaction);
    this.playerLevelRepo = AppDataSource.getRepository(PlayerLevel);
  }

  /**
   * Get all challenges with optional filtering
   */
  async getChallenges(filter?: ChallengeFilter): Promise<Challenge[]> {
    try {
      const query = this.challengeRepo.createQueryBuilder('challenge')
        .leftJoinAndSelect('challenge.creator', 'creator')
        .leftJoinAndSelect('challenge.team', 'team')
        .leftJoinAndSelect('challenge.participants', 'participants')
        .leftJoinAndSelect('challenge.rewards', 'rewards')
        .where('1=1');

      if (filter) {
        if (filter.type) {
          query.andWhere('challenge.type = :type', { type: filter.type });
        }

        if (filter.category) {
          query.andWhere('challenge.category = :category', { category: filter.category });
        }

        if (filter.status) {
          query.andWhere('challenge.status = :status', { status: filter.status });
        }

        if (filter.creatorId) {
          query.andWhere('challenge.creatorId = :creatorId', { creatorId: filter.creatorId });
        }

        if (filter.teamId) {
          query.andWhere('challenge.teamId = :teamId', { teamId: filter.teamId });
        }

        if (filter.featured !== undefined) {
          query.andWhere('challenge.metadata->\'featured\' = :featured', { featured: filter.featured });
        }

        if (filter.difficulty) {
          query.andWhere('challenge.metadata->\'difficulty\' = :difficulty', { difficulty: filter.difficulty });
        }

        if (filter.search) {
          query.andWhere('(challenge.title ILIKE :search OR challenge.description ILIKE :search)',
            { search: `%${filter.search}%` });
        }
      }

      query.orderBy('challenge.createdAt', 'DESC');

      const challenges = await query.getMany();
      logger.info(`Retrieved ${challenges.length} challenges`);
      return challenges;
    } catch (error) {
      logger.error('Error getting challenges:', error);
      throw error;
    }
  }

  /**
   * Get challenge by ID with full details
   */
  async getChallengeById(id: string): Promise<Challenge | null> {
    try {
      const challenge = await this.challengeRepo.findOne({
        where: { id },
        relations: ['creator', 'team', 'participants', 'participants.participant', 'rewards', 'progressEntries']
      });

      if (challenge) {
        logger.info(`Retrieved challenge: ${challenge.title}`);
      }
      return challenge;
    } catch (error) {
      logger.error('Error getting challenge by ID:', error);
      throw error;
    }
  }

  /**
   * Create a new challenge
   */
  async createChallenge(creatorId: string, challengeData: CreateChallengeData): Promise<Challenge> {
    try {
      const challenge = this.challengeRepo.create({
        ...challengeData,
        creatorId,
        status: 'draft',
        settings: {
          isPublic: true,
          allowLateJoin: true,
          autoComplete: true,
          notifications: true,
          ...challengeData.settings
        },
        metadata: {
          difficulty: 'medium',
          estimatedDuration: 30,
          tags: [],
          ...challengeData.metadata
        }
      });

      const savedChallenge = await this.challengeRepo.save(challenge);

      // Create rewards if provided
      if (challengeData.rewards && challengeData.rewards.length > 0) {
        for (const rewardData of challengeData.rewards) {
          const reward = this.rewardRepo.create({
            ...rewardData,
            challengeId: savedChallenge.id
          });
          await this.rewardRepo.save(reward);
        }
      }

      logger.info(`Created new challenge: ${savedChallenge.title}`);
      return savedChallenge;
    } catch (error) {
      logger.error('Error creating challenge:', error);
      throw error;
    }
  }

  /**
   * Join a challenge
   */
  async joinChallenge(challengeId: string, participantId: string): Promise<ChallengeParticipant> {
    try {
      // Check if already participating
      const existingParticipant = await this.participantRepo.findOne({
        where: { challengeId, participantId }
      });

      if (existingParticipant) {
        throw new Error('Already participating in this challenge');
      }

      const participant = this.participantRepo.create({
        challengeId,
        participantId,
        status: 'joined',
        joinedAt: new Date(),
        metadata: {
          joinMethod: 'direct',
          preferences: {
            notifications: true,
            publicProgress: true
          }
        }
      });

      const savedParticipant = await this.participantRepo.save(participant);

      // Initialize progress
      await this.initializeChallengeProgress(challengeId, participantId);

      logger.info(`User ${participantId} joined challenge ${challengeId}`);
      return savedParticipant;
    } catch (error) {
      logger.error('Error joining challenge:', error);
      throw error;
    }
  }

  /**
   * Update challenge progress
   */
  async updateChallengeProgress(
    challengeId: string,
    participantId: string,
    progressData: ChallengeProgressData
  ): Promise<ChallengeProgress> {
    try {
      let progress = await this.progressRepo.findOne({
        where: { challengeId, participantId }
      });

      if (!progress) {
        progress = this.progressRepo.create({
          challengeId,
          participantId,
          ...progressData,
          startedAt: progressData.startedAt || new Date()
        });
      } else {
        progress.currentValue = progressData.currentValue;
        progress.targetValue = progressData.targetValue;
        progress.status = progressData.status;
        progress.progressData = progressData.progressData || progress.progressData;
        progress.metadata = progressData.metadata || progress.metadata;

        if (progressData.startedAt && !progress.startedAt) {
          progress.startedAt = progressData.startedAt;
        }

        if (progressData.completedAt) {
          progress.completedAt = progressData.completedAt;
        }
      }

      const savedProgress = await this.progressRepo.save(progress);

      // Check if challenge should be marked as completed
      if (savedProgress.currentValue >= savedProgress.targetValue && savedProgress.status === 'in_progress') {
        await this.completeChallenge(challengeId, participantId);
      }

      logger.info(`Updated progress for user ${participantId} in challenge ${challengeId}`);
      return savedProgress;
    } catch (error) {
      logger.error('Error updating challenge progress:', error);
      throw error;
    }
  }

  /**
   * Complete a challenge and award rewards
   */
  async completeChallenge(challengeId: string, participantId: string): Promise<void> {
    try {
      // Update progress status
      await this.progressRepo.update(
        { challengeId, participantId },
        {
          status: 'completed',
          completedAt: new Date()
        }
      );

      // Update participant status
      await this.participantRepo.update(
        { challengeId, participantId },
        {
          status: 'completed',
          completedAt: new Date()
        }
      );

      // Award rewards
      await this.awardChallengeRewards(challengeId, participantId);

      logger.info(`Completed challenge ${challengeId} for user ${participantId}`);
    } catch (error) {
      logger.error('Error completing challenge:', error);
      throw error;
    }
  }

  /**
   * Award rewards for completing a challenge
   */
  private async awardChallengeRewards(challengeId: string, participantId: string): Promise<void> {
    try {
      const rewards = await this.rewardRepo.find({
        where: { challengeId, isActive: true }
      });

      for (const reward of rewards) {
        if (reward.currentClaims >= reward.maxClaims && reward.maxClaims > 0) {
          continue; // Skip if max claims reached
        }

        // Check trigger conditions
        if (await this.checkRewardTrigger(reward, challengeId, participantId)) {
          await this.awardReward(reward, participantId);

          // Increment claim count
          await this.rewardRepo.increment({ id: reward.id }, 'currentClaims', 1);
        }
      }
    } catch (error) {
      logger.error('Error awarding challenge rewards:', error);
      throw error;
    }
  }

  /**
   * Check if reward trigger conditions are met
   */
  private async checkRewardTrigger(
    reward: ChallengeReward,
    challengeId: string,
    participantId: string
  ): Promise<boolean> {
    try {
      const progress = await this.progressRepo.findOne({
        where: { challengeId, participantId }
      });

      if (!progress) return false;

      switch (reward.triggerCondition) {
        case 'completion':
          return progress.status === 'completed';

        case 'milestone':
          return progress.currentValue >= (reward.triggerRules?.milestoneValue || 0);

        case 'participation':
          return progress.currentValue >= (reward.triggerRules?.minProgress || 0);

        case 'top_performer':
          // Check if participant is in top positions
          const leaderboard = await this.getChallengeLeaderboard(challengeId);
          const participantPosition = leaderboard.findIndex(p => p.participantId === participantId);
          return participantPosition >= 0 && participantPosition < (reward.triggerRules?.topPosition || 3);

        default:
          return false;
      }
    } catch (error) {
      logger.error('Error checking reward trigger:', error);
      return false;
    }
  }

  /**
   * Award a specific reward to a participant
   */
  private async awardReward(reward: ChallengeReward, participantId: string): Promise<void> {
    try {
      switch (reward.type) {
        case 'xp':
          await this.awardXP(participantId, reward.rewardData.xpAmount || 0, 'challenge_completion');
          break;

        case 'badge':
          if (reward.rewardData.badgeId && reward.rewardData.badgeName) {
            await this.awardBadge(participantId, reward.rewardData.badgeId, reward.rewardData.badgeName);
          }
          break;

        case 'title':
          // Handle title rewards (could be stored in user metadata)
          break;

        case 'item':
          // Handle item rewards (could be virtual items)
          break;

        case 'feature':
          // Handle feature unlocks
          break;
      }

      logger.info(`Awarded ${reward.type} reward to user ${participantId}`);
    } catch (error) {
      logger.error('Error awarding reward:', error);
      throw error;
    }
  }

  /**
   * Award XP to a user
   */
  private async awardXP(participantId: string, xpAmount: number, reason: string): Promise<void> {
    try {
      if (xpAmount <= 0) return;

      // Create XP transaction
      const xpTransaction = this.xpTransactionRepo.create({
        playerId: participantId,
        xpAmount,
        reason,
        referenceType: 'challenge_reward'
      });

      await this.xpTransactionRepo.save(xpTransaction);

      // Update player level if needed
      const playerLevel = await this.playerLevelRepo.findOne({
        where: { playerId: participantId }
      });

      if (playerLevel) {
        playerLevel.totalXP += xpAmount;
        await this.playerLevelRepo.save(playerLevel);
      }

      logger.info(`Awarded ${xpAmount} XP to user ${participantId} for ${reason}`);
    } catch (error) {
      logger.error('Error awarding XP:', error);
      throw error;
    }
  }

  /**
   * Award badge to a user
   */
  private async awardBadge(participantId: string, badgeId: string, badgeName: string): Promise<void> {
    try {
      // Check if user already has this badge
      const existingBadge = await this.playerBadgeRepo.findOne({
        where: { playerId: participantId, badgeId }
      });

      if (existingBadge) return; // Already has badge

      const playerBadge = this.playerBadgeRepo.create({
        playerId: participantId,
        badgeId,
        earnedDate: new Date()
      });

      await this.playerBadgeRepo.save(playerBadge);

      logger.info(`Awarded badge ${badgeName} to user ${participantId}`);
    } catch (error) {
      logger.error('Error awarding badge:', error);
      throw error;
    }
  }

  /**
   * Initialize challenge progress for a new participant
   */
  private async initializeChallengeProgress(challengeId: string, participantId: string): Promise<void> {
    try {
      const challenge = await this.challengeRepo.findOne({ where: { id: challengeId } });
      if (!challenge) return;

      const progress = this.progressRepo.create({
        challengeId,
        participantId,
        currentValue: 0,
        targetValue: challenge.rules.targetValue,
        status: 'not_started',
        progressData: {
          milestones: [],
          dailyProgress: [],
          streak: {
            current: 0,
            longest: 0,
            lastActivity: new Date()
          }
        },
        metadata: {
          source: 'manual'
        }
      });

      await this.progressRepo.save(progress);
    } catch (error) {
      logger.error('Error initializing challenge progress:', error);
      throw error;
    }
  }

  /**
   * Get challenge leaderboard
   */
  async getChallengeLeaderboard(challengeId: string): Promise<Array<{
    participantId: string;
    participantName: string;
    currentValue: number;
    targetValue: number;
    progress: number;
    position: number;
  }>> {
    try {
      const progressEntries = await this.progressRepo.find({
        where: { challengeId },
        relations: ['participant']
      });

      const leaderboard = progressEntries
        .map((entry, index) => ({
          participantId: entry.participantId,
          participantName: `${entry.participant.firstName} ${entry.participant.lastName}`,
          currentValue: entry.currentValue,
          targetValue: entry.targetValue,
          progress: Math.round((entry.currentValue / entry.targetValue) * 100),
          position: 0 // Will be set after sorting
        }))
        .sort((a, b) => b.currentValue - a.currentValue)
        .map((entry, index) => ({
          ...entry,
          position: index + 1
        }));

      return leaderboard;
    } catch (error) {
      logger.error('Error getting challenge leaderboard:', error);
      throw error;
    }
  }

  /**
   * Get user's active challenges
   */
  async getUserActiveChallenges(participantId: string): Promise<Challenge[]> {
    try {
      const challenges = await this.challengeRepo
        .createQueryBuilder('challenge')
        .innerJoin('challenge.participants', 'participant', 'participant.participantId = :participantId', { participantId })
        .where('challenge.status = :status', { status: 'active' })
        .andWhere('participant.status IN (:...statuses)', { statuses: ['joined', 'active'] })
        .leftJoinAndSelect('challenge.creator', 'creator')
        .leftJoinAndSelect('challenge.team', 'team')
        .getMany();

      logger.info(`Retrieved ${challenges.length} active challenges for user ${participantId}`);
      return challenges;
    } catch (error) {
      logger.error('Error getting user active challenges:', error);
      throw error;
    }
  }

  /**
   * Get user's challenge progress for a specific challenge
   */
  async getUserChallengeProgress(challengeId: string, participantId: string): Promise<ChallengeProgress | null> {
    try {
      const progress = await this.progressRepo.findOne({
        where: { challengeId, participantId },
        relations: ['challenge', 'participant']
      });

      return progress;
    } catch (error) {
      logger.error('Error getting user challenge progress:', error);
      throw error;
    }
  }
}