import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Team } from './Team';
import { User } from './User';
import { PlayerGameStats } from './PlayerGameStats';

@Entity('games')
export class Game {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  title: string;

  @Column('uuid')
  teamId: string;

  @Column({ length: 100 })
  opponent: string;

  @Column('date')
  scheduledDate: Date;

  @Column('time')
  startTime: string;

  @Column({ length: 200, nullable: true })
  location: string;

  @Column({
    type: 'enum',
    enum: ['league', 'tournament', 'friendly', 'practice'],
    default: 'league'
  })
  gameType: 'league' | 'tournament' | 'friendly' | 'practice';

  @Column({
    type: 'enum',
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled'
  })
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

  @Column({ default: 0 })
  homeScore: number;

  @Column({ default: 0 })
  awayScore: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'teamId' })
  team: Team;

  @OneToMany(() => PlayerGameStats, stats => stats.game)
  playerStats: PlayerGameStats[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}