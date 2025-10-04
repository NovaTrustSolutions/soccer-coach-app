import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { User } from './User';
import { Badge } from './Badge';
import { Game } from './Game';
import { Practice } from './Practice';

@Entity('player_badges')
@Unique(['playerId', 'badgeId'])
export class PlayerBadge {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  playerId: string;

  @Column('uuid')
  badgeId: string;

  @Column('date')
  earnedDate: Date;

  @Column('uuid', { nullable: true })
  gameId: string;

  @Column('uuid', { nullable: true })
  practiceId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'playerId' })
  player: User;

  @ManyToOne(() => Badge, badge => badge.playerBadges, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'badgeId' })
  badge: Badge;

  @ManyToOne(() => Game, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'gameId' })
  game: Game;

  @ManyToOne(() => Practice, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'practiceId' })
  practice: Practice;
}