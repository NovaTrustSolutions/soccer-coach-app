import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from './User';
import { PlayerLevel } from './PlayerLevel';

@Entity('xp_transactions')
export class XPTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  playerId: string;

  @Column()
  xpAmount: number;

  @Column({ length: 100 })
  reason: string; // e.g., 'practice_attendance', 'goal_scored'

  @Column('uuid', { nullable: true })
  referenceId: string;

  @Column({ length: 50, nullable: true })
  referenceType: string; // e.g., 'game', 'practice', 'badge'

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'playerId' })
  player: User;

  @ManyToOne(() => PlayerLevel, level => level.xpTransactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'playerId' })
  playerLevel: PlayerLevel;

  @CreateDateColumn()
  createdAt: Date;
}