import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Game } from './Game';
import { User } from './User';

@Entity('player_game_stats')
@Unique(['gameId', 'playerId'])
export class PlayerGameStats {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  gameId: string;

  @Column('uuid')
  playerId: string;

  @Column({ default: 0 })
  goals: number;

  @Column({ default: 0 })
  assists: number;

  @Column({ default: 0 })
  minutesPlayed: number;

  @Column({ nullable: true })
  position: string;

  @Column({ type: 'int', nullable: true })
  performanceRating: number; // 1-10 scale

  @Column({ type: 'text', nullable: true })
  notes: string;

  @ManyToOne(() => Game, game => game.playerStats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'gameId' })
  game: Game;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'playerId' })
  player: User;
}