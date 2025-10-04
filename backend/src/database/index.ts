import { DataSource } from 'typeorm';
import { logger } from '../utils/logger';
import { User } from './entities/User';
import { Team } from './entities/Team';
import { TeamMembership } from './entities/TeamMembership';
import { Practice } from './entities/Practice';
import { Drill } from './entities/Drill';
import { Game } from './entities/Game';
import { PlayerGameStats } from './entities/PlayerGameStats';
import { Badge } from './entities/Badge';
import { PlayerBadge } from './entities/PlayerBadge';
import { PlayerLevel } from './entities/PlayerLevel';
import { XPTransaction } from './entities/XPTransaction';
import { Challenge } from './entities/Challenge';
import { ChallengeParticipant } from './entities/ChallengeParticipant';
import { ChallengeProgress } from './entities/ChallengeProgress';
import { ChallengeReward } from './entities/ChallengeReward';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'soccer_coach_app',
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV !== 'production',
  entities: [
    User,
    Team,
    TeamMembership,
    Practice,
    Drill,
    Game,
    PlayerGameStats,
    Badge,
    PlayerBadge,
    PlayerLevel,
    XPTransaction,
    Challenge,
    ChallengeParticipant,
    ChallengeProgress,
    ChallengeReward
  ],
  migrations: ['src/database/migrations/*.ts'],
  subscribers: []
});

export async function initializeDatabase() {
  try {
    await AppDataSource.initialize();
    logger.info('Database connection initialized');
  } catch (error) {
    logger.error('Error initializing database:', error);
    throw error;
  }
}