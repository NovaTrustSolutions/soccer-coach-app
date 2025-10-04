import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './User';
import { Challenge } from './Challenge';

@Entity('challenge_participants')
export class ChallengeParticipant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  challengeId: string;

  @Column('uuid')
  participantId: string;

  @Column({
    type: 'enum',
    enum: ['joined', 'active', 'completed', 'withdrawn'],
    default: 'joined'
  })
  status: 'joined' | 'active' | 'completed' | 'withdrawn';

  @Column({ type: 'timestamp', nullable: true })
  joinedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    invitedBy?: string;
    joinMethod: 'direct' | 'invitation' | 'code';
    preferences?: {
      notifications: boolean;
      publicProgress: boolean;
    };
  };

  @ManyToOne(() => Challenge, challenge => challenge.participants, { onDelete: 'CASCADE' })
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