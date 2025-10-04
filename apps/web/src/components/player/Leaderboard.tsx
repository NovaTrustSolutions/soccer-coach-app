'use client';

import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const LeaderboardContainer = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const LeaderboardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const Title = styled.h3`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin: 0;
`;

const CategorySelector = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[2]};
`;

const CategoryButton = styled.button<{ active?: boolean }>`
  padding: ${soccerTheme.spacing[2]} ${soccerTheme.spacing[4]};
  border: 2px solid ${soccerTheme.colors.gray[300]};
  border-radius: ${soccerTheme.borderRadius.md};
  background: ${props => props.active ? soccerTheme.colors.primary[600] : soccerTheme.colors.background.primary};
  color: ${props => props.active ? soccerTheme.colors.text.light : soccerTheme.colors.gray[600]};
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    border-color: ${soccerTheme.colors.primary[400]};
  }
`;

const LeaderboardTable = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.lg};
  overflow: hidden;
  border: 1px solid ${soccerTheme.colors.gray[200]};
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 80px 1fr 120px 100px;
  gap: ${soccerTheme.spacing[4]};
  padding: ${soccerTheme.spacing[4]};
  background: ${soccerTheme.colors.gray[50]};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.gray[700]};
  border-bottom: 1px solid ${soccerTheme.colors.gray[200]};
`;

const TableRow = styled.div<{ position: number }>`
  display: grid;
  grid-template-columns: 80px 1fr 120px 100px;
  gap: ${soccerTheme.spacing[4]};
  padding: ${soccerTheme.spacing[4]};
  align-items: center;
  background: ${props => {
    if (props.position === 1) return 'linear-gradient(135deg, #FFD70020 0%, #FFA50020 100%)';
    if (props.position === 2) return 'linear-gradient(135deg, #C0C0C020 0%, #A0A0A020 100%)';
    if (props.position === 3) return 'linear-gradient(135deg, #CD7F3220 0%, #B8860B20 100%)';
    return soccerTheme.colors.background.primary;
  }};
  border-bottom: 1px solid ${soccerTheme.colors.gray[100]};
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    background: ${soccerTheme.colors.gray[50]};
  }
`;

const Position = styled.div<{ position: number }>`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  text-align: center;

  ${props => {
    if (props.position === 1) return `color: #FFD700;`;
    if (props.position === 2) return `color: #C0C0C0;`;
    if (props.position === 3) return `color: #CD7F32;`;
    return `color: ${soccerTheme.colors.gray[600]};`;
  }}
`;

const PlayerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[3]};
`;

const PlayerAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${soccerTheme.colors.primary[200]};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
`;

const PlayerDetails = styled.div`
  flex: 1;
`;

const PlayerName = styled.div`
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  color: ${soccerTheme.colors.primary[600]};
`;

const PlayerTeam = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const LevelBadge = styled.div`
  background: ${soccerTheme.colors.secondary[500]};
  color: ${soccerTheme.colors.text.light};
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[2]};
  border-radius: ${soccerTheme.borderRadius.full};
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
`;

const Score = styled.div`
  font-size: ${soccerTheme.typography.fontSize.lg};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[600]};
  text-align: center;
`;

const BadgeGallery = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  margin-top: ${soccerTheme.spacing[8]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const GalleryTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const BadgeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: ${soccerTheme.spacing[4]};
`;

const BadgeCard = styled.div<{ earned: boolean; rarity: string }>`
  background: ${props => props.earned ? soccerTheme.colors.background.primary : soccerTheme.colors.gray[100]};
  border: 2px solid ${props => {
    if (!props.earned) return soccerTheme.colors.gray[300];
    switch (props.rarity) {
      case 'legendary': return '#FFD700';
      case 'epic': return '#FF69B4';
      case 'rare': return '#4CAF50';
      default: return soccerTheme.colors.primary[300];
    }
  }};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[4]};
  text-align: center;
  opacity: ${props => props.earned ? 1 : 0.5};
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${soccerTheme.shadows.md};
  }
`;

const BadgeIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const BadgeName = styled.div`
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[1]};
`;

const BadgeDescription = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const RarityBadge = styled.span<{ rarity: string }>`
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[2]};
  border-radius: ${soccerTheme.borderRadius.full};
  font-size: ${soccerTheme.typography.fontSize.xs};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  background: ${props => {
    switch (props.rarity) {
      case 'legendary': return '#FFD70020';
      case 'epic': return '#FF69B420';
      case 'rare': return '#4CAF5020';
      default: return soccerTheme.colors.gray[100];
    }
  }};
  color: ${props => {
    switch (props.rarity) {
      case 'legendary': return '#FFD700';
      case 'epic': return '#FF69B4';
      case 'rare': return '#4CAF50';
      default: return soccerTheme.colors.gray[600];
    }
  }};
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${soccerTheme.spacing[12]};
  color: ${soccerTheme.colors.gray[500]};
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const EmptyTitle = styled.h4`
  font-size: ${soccerTheme.typography.fontSize.xl};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const EmptyDescription = styled.p`
  font-size: ${soccerTheme.typography.fontSize.base};
  margin-bottom: ${soccerTheme.spacing[6]};
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
`;

interface LeaderboardEntry {
  id: string;
  name: string;
  team: string;
  level: number;
  xp: number;
  avatar: string;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  earned: boolean;
  earnedDate?: Date;
  category: string;
}

interface LeaderboardProps {
  currentPlayerId?: string;
}

export const Leaderboard = ({ currentPlayerId }: LeaderboardProps) => {
  const [activeCategory, setActiveCategory] = useState<'xp' | 'level' | 'badges'>('xp');
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [playerBadges, setPlayerBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Mock leaderboard data
        const mockLeaderboard: LeaderboardEntry[] = [
          { id: 'player_2', name: 'Sophia Williams', team: 'U12 Girls Premier', level: 4, xp: 1250, avatar: '👩‍🦰' },
          { id: 'player_1', name: 'Emma Johnson', team: 'U12 Girls Premier', level: 3, xp: 890, avatar: '⚽' },
          { id: 'player_3', name: 'Olivia Brown', team: 'U12 Girls Premier', level: 2, xp: 650, avatar: '👩‍🦱' },
          { id: 'player_4', name: 'Ava Davis', team: 'U10 Boys Development', level: 3, xp: 720, avatar: '👩‍🎓' },
          { id: 'player_5', name: 'Mia Wilson', team: 'U10 Boys Development', level: 2, xp: 580, avatar: '👩‍💼' }
        ];

        // Mock badges data
        const mockBadges: Badge[] = [
          { id: 'badge_1', name: 'First Goal', description: 'Score your first goal', icon: '⚽', rarity: 'common', earned: true, earnedDate: new Date(), category: 'skill' },
          { id: 'badge_2', name: 'Team Player', description: 'Get 5 assists', icon: '🤝', rarity: 'common', earned: true, earnedDate: new Date(), category: 'teamwork' },
          { id: 'badge_3', name: 'Speed Demon', description: 'Win 3 speed challenges', icon: '🏃‍♀️', rarity: 'rare', earned: false, category: 'fitness' },
          { id: 'badge_4', name: 'Perfect Attendance', description: 'Attend 10 practices in a row', icon: '📅', rarity: 'rare', earned: false, category: 'attendance' },
          { id: 'badge_5', name: 'Leadership', description: 'Help teammates improve', icon: '👑', rarity: 'epic', earned: false, category: 'leadership' },
          { id: 'badge_6', name: 'Legendary Player', description: 'Reach maximum level', icon: '🏆', rarity: 'legendary', earned: false, category: 'achievement' }
        ];

        setLeaderboardData(mockLeaderboard);
        setPlayerBadges(mockBadges);
      } catch (error) {
        console.error('Error fetching leaderboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeCategory]);

  const sortedLeaderboard = [...leaderboardData].sort((a, b) => {
    switch (activeCategory) {
      case 'xp':
        return b.xp - a.xp;
      case 'level':
        return b.level - a.level;
      case 'badges':
        return b.xp - a.xp; // Using XP as proxy for badge count
      default:
        return 0;
    }
  });

  const currentPlayerRank = sortedLeaderboard.findIndex(player => player.id === currentPlayerId) + 1;

  if (loading) {
    return (
      <LeaderboardContainer>
        <div style={{ textAlign: 'center', padding: soccerTheme.spacing[8] }}>
          <div style={{ fontSize: '2rem', marginBottom: soccerTheme.spacing[4] }}>🏆</div>
          <div>Loading leaderboard...</div>
        </div>
      </LeaderboardContainer>
    );
  }

  return (
    <div>
      <LeaderboardContainer>
        <LeaderboardHeader>
          <Title>🏆 Leaderboard</Title>

          <CategorySelector>
            <CategoryButton
              active={activeCategory === 'xp'}
              onClick={() => setActiveCategory('xp')}
            >
              ⭐ XP
            </CategoryButton>
            <CategoryButton
              active={activeCategory === 'level'}
              onClick={() => setActiveCategory('level')}
            >
              📊 Level
            </CategoryButton>
            <CategoryButton
              active={activeCategory === 'badges'}
              onClick={() => setActiveCategory('badges')}
            >
              🏅 Badges
            </CategoryButton>
          </CategorySelector>
        </LeaderboardHeader>

        <LeaderboardTable>
          <TableHeader>
            <div>Rank</div>
            <div>Player</div>
            <div>Team</div>
            <div>{activeCategory === 'xp' ? 'XP' : activeCategory === 'level' ? 'Level' : 'Badges'}</div>
          </TableHeader>

          {sortedLeaderboard.map((player, index) => (
            <TableRow key={player.id} position={index + 1}>
              <Position position={index + 1}>
                {index + 1 === 1 ? '🥇' : index + 1 === 2 ? '🥈' : index + 1 === 3 ? '🥉' : `#${index + 1}`}
              </Position>

              <PlayerInfo>
                <PlayerAvatar>{player.avatar}</PlayerAvatar>
                <PlayerDetails>
                  <PlayerName>{player.name}</PlayerName>
                  <PlayerTeam>{player.team}</PlayerTeam>
                </PlayerDetails>
              </PlayerInfo>

              <LevelBadge>Level {player.level}</LevelBadge>

              <Score>
                {activeCategory === 'xp' ? `${player.xp} XP` :
                 activeCategory === 'level' ? `Level ${player.level}` :
                 `${Math.floor(player.xp / 100)} badges`}
              </Score>
            </TableRow>
          ))}
        </LeaderboardTable>

        {currentPlayerRank > 0 && (
          <div style={{
            marginTop: soccerTheme.spacing[4],
            padding: soccerTheme.spacing[4],
            background: soccerTheme.colors.primary[50],
            borderRadius: soccerTheme.borderRadius.md,
            textAlign: 'center'
          }}>
            <p style={{ color: soccerTheme.colors.primary[600], fontWeight: 'bold' }}>
              Your Rank: #{currentPlayerRank}
            </p>
          </div>
        )}
      </LeaderboardContainer>

      <BadgeGallery>
        <GalleryTitle>🏅 Badge Collection</GalleryTitle>

        {playerBadges.length === 0 ? (
          <EmptyState>
            <EmptyIcon>🏆</EmptyIcon>
            <EmptyTitle>No badges yet</EmptyTitle>
            <EmptyDescription>
              Complete challenges and games to earn your first badge!
            </EmptyDescription>
            <WebButton
              title="View Challenges"
              variant="outline"
            />
          </EmptyState>
        ) : (
          <BadgeGrid>
            {playerBadges.map((badge) => (
              <BadgeCard
                key={badge.id}
                earned={badge.earned}
                rarity={badge.rarity}
              >
                <BadgeIcon>{badge.icon}</BadgeIcon>
                <BadgeName>{badge.name}</BadgeName>
                <BadgeDescription>{badge.description}</BadgeDescription>
                <RarityBadge rarity={badge.rarity}>
                  {badge.rarity}
                </RarityBadge>
              </BadgeCard>
            ))}
          </BadgeGrid>
        )}
      </BadgeGallery>
    </div>
  );
};