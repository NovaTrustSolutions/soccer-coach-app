import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Challenge } from './Challenge';

export type RewardType = 'xp' | 'badge' | 'title' | 'item' | 'feature';

@Entity('challenge_rewards')
export class ChallengeReward {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  challengeId: string;

  @Column({
    type: 'enum',
    enum: ['xp', 'badge', 'title', 'item', 'feature']
  })
  type: RewardType;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'jsonb' })
  rewardData: {
    // For XP rewards
    xpAmount?: number;

    // For badge rewards
    badgeId?: string;
    badgeName?: string;

    // For title rewards
    title?: string;
    titleColor?: string;

    // For item rewards
    itemId?: string;
    itemName?: string;
    itemIcon?: string;

    // For feature rewards
    feature?: string;
    featureDescription?: string;
  };

  @Column({
    type: 'enum',
    enum: ['completion', 'milestone', 'participation', 'top_performer'],
    default: 'completion'
  })
  triggerCondition: 'completion' | 'milestone' | 'participation' | 'top_performer';

  @Column({ type: 'jsonb', nullable: true })
  triggerRules: {
    // For milestone rewards
    milestoneValue?: number;

    // For top performer rewards
    topPosition?: number;
    minParticipants?: number;

    // For participation rewards
    minProgress?: number;
  };

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  maxClaims: number; // 0 = unlimited

  @Column({ default: 0 })
  currentClaims: number;

  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    rarity?: 'common' | 'rare' | 'epic' | 'legendary';
    iconUrl?: string;
    animation?: string;
    sound?: string;
  };

  @ManyToOne(() => Challenge, challenge => challenge.rewards, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'challengeId' })
  challenge: Challenge;

  @CreateDateColumn()
  createdAt: Date;
}