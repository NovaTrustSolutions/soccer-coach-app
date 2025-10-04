import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn, Unique, UpdateDateColumn } from 'typeorm';
import { User } from './User';
import { XPTransaction } from './XPTransaction';

@Entity('player_levels')
@Unique(['playerId'])
export class PlayerLevel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  playerId: string;

  @Column({ default: 1 })
  currentLevel: number;

  @Column({ default: 0 })
  currentXP: number;

  @Column({ default: 0 })
  totalXP: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.00 })
  levelProgress: number; // percentage to next level

  @Column('date', { nullable: true })
  lastActivityDate: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'playerId' })
  player: User;

  @OneToMany(() => XPTransaction, transaction => transaction.player)
  xpTransactions: XPTransaction[];

  @UpdateDateColumn()
  updatedAt: Date;
}