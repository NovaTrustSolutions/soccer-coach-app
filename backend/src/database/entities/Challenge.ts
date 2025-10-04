import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './User';
import { Team } from './Team';
import { ChallengeParticipant } from './ChallengeParticipant';
import { ChallengeProgress } from './ChallengeProgress';
import { ChallengeReward } from './ChallengeReward';

export type ChallengeType = 'individual' | 'team' | 'global';
export type ChallengeCategory = 'skills' | 'fitness' | 'team-based' | 'seasonal';
export type ChallengeStatus = 'draft' | 'active' | 'completed' | 'cancelled';

@Entity('challenges')
export class Challenge {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: ['individual', 'team', 'global']
  })
  type: ChallengeType;

  @Column({
    type: 'enum',
    enum: ['skills', 'fitness', 'team-based', 'seasonal']
  })
  category: ChallengeCategory;

  @Column({
    type: 'enum',
    enum: ['draft', 'active', 'completed', 'cancelled'],
    default: 'draft'
  })
  status: ChallengeStatus;

  @Column('uuid')
  creatorId: string;

  @Column('uuid', { nullable: true })
  teamId: string;

  @Column({ type: 'jsonb' })
  rules: {
    targetValue: number;
    metric: string; // e.g., 'goals', 'distance', 'sessions', 'wins'
    timeframe: number; // in days
    maxParticipants?: number;
  };

  @Column({ type: 'jsonb', nullable: true })
  settings: {
    isPublic: boolean;
    allowLateJoin: boolean;
    autoComplete: boolean;
    notifications: boolean;
  };

  @Column({ type: 'timestamp' })
  startDate: Date;

  @Column({ type: 'timestamp' })
  endDate: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    difficulty: 'easy' | 'medium' | 'hard';
    estimatedDuration: number; // in minutes
    tags: string[];
    iconUrl?: string;
    featured?: boolean;
  };

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'creatorId' })
  creator: User;

  @ManyToOne(() => Team, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'teamId' })
  team: Team;

  @OneToMany(() => ChallengeParticipant, participant => participant.challenge)
  participants: ChallengeParticipant[];

  @OneToMany(() => ChallengeProgress, progress => progress.challenge)
  progressEntries: ChallengeProgress[];

  @OneToMany(() => ChallengeReward, reward => reward.challenge)
  rewards: ChallengeReward[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}