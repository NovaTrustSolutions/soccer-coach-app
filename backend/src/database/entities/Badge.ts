import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { PlayerBadge } from './PlayerBadge';

@Entity('badges')
export class Badge {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  iconUrl: string;

  @Column({
    type: 'enum',
    enum: ['skill', 'teamwork', 'attendance', 'sportsmanship', 'leadership']
  })
  category: 'skill' | 'teamwork' | 'attendance' | 'sportsmanship' | 'leadership';

  @Column({ default: 10 })
  points: number;

  @Column({
    type: 'enum',
    enum: ['common', 'rare', 'epic', 'legendary'],
    default: 'common'
  })
  rarity: 'common' | 'rare' | 'epic' | 'legendary';

  @Column({ type: 'jsonb', nullable: true })
  requirements: any; // Flexible requirements structure

  @OneToMany(() => PlayerBadge, playerBadge => playerBadge.badge)
  playerBadges: PlayerBadge[];

  @CreateDateColumn()
  createdAt: Date;
}