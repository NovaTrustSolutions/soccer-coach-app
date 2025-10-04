import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './User';
import { Challenge } from './Challenge';

@Entity('challenge_progress')
export class ChallengeProgress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  challengeId: string;

  @Column('uuid')
  participantId: string;

  @Column({ default: 0 })
  currentValue: number;

  @Column({ default: 0 })
  targetValue: number;

  @Column({
    type: 'enum',
    enum: ['not_started', 'in_progress', 'completed', 'failed'],
    default: 'not_started'
  })
  status: 'not_started' | 'in_progress' | 'completed' | 'failed';

  @Column({ type: 'jsonb', nullable: true })
  progressData: {
    milestones: Array<{
      value: number;
      achievedAt?: Date;
      reward?: string;
    }>;
    dailyProgress: Array<{
      date: string;
      value: number;
    }>;
    streak: {
      current: number;
      longest: number;
      lastActivity: Date;
    };
  };

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    lastUpdatedActivity?: string;
    source: 'manual' | 'auto' | 'game' | 'practice';
    notes?: string;
  };

  @ManyToOne(() => Challenge, challenge => challenge.progressEntries, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'challengeId' })
  challenge: Challenge;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'participantId' })
  participant: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}