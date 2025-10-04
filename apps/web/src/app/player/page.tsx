'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { AvatarCustomizer } from '@/components/player/AvatarCustomizer';
import { SkillGames } from '@/components/player/SkillGames';
import { Leaderboard } from '@/components/player/Leaderboard';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const PlayerContainer = styled.div`
  min-height: 100vh;
  background: ${soccerTheme.colors.background.secondary};
`;

const Header = styled.header`
  background: linear-gradient(135deg, ${soccerTheme.colors.primary[400]} 0%, ${soccerTheme.colors.primary[600]} 100%);
  color: ${soccerTheme.colors.text.light};
  padding: ${soccerTheme.spacing[6]} ${soccerTheme.spacing[8]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PlayerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[4]};
`;

const Avatar = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: ${soccerTheme.colors.primary[300]};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  border: 3px solid ${soccerTheme.colors.text.light};
`;

const PlayerDetails = styled.div`
  h1 {
    font-size: ${soccerTheme.typography.fontSize['2xl']};
    font-weight: ${soccerTheme.typography.fontWeight.bold};
    margin: 0;
  }

  p {
    font-size: ${soccerTheme.typography.fontSize.base};
    opacity: 0.9;
    margin: 0;
  }
`;

const LevelBadge = styled.div`
  background: ${soccerTheme.colors.secondary[500]};
  color: ${soccerTheme.colors.text.light};
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[3]};
  border-radius: ${soccerTheme.borderRadius.full};
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
`;

const Navigation = styled.nav`
  background: ${soccerTheme.colors.background.primary};
  border-bottom: 1px solid ${soccerTheme.colors.gray[200]};
  padding: ${soccerTheme.spacing[4]} ${soccerTheme.spacing[8]};
`;

const NavContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  gap: ${soccerTheme.spacing[6]};
`;

const NavItem = styled.button<{ active?: boolean }>`
  background: none;
  border: none;
  padding: ${soccerTheme.spacing[3]} ${soccerTheme.spacing[4]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  color: ${props => props.active ? soccerTheme.colors.primary[600] : soccerTheme.colors.gray[600]};
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    background: ${soccerTheme.colors.gray[50]};
    color: ${soccerTheme.colors.primary[600]};
  }

  ${props => props.active && `
    background: ${soccerTheme.colors.primary[50]};
    border-bottom: 2px solid ${soccerTheme.colors.primary[600]};
  `}
`;

const MainContent = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: ${soccerTheme.spacing[8]};
`;

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${soccerTheme.spacing[6]};
  margin-bottom: ${soccerTheme.spacing[8]};
`;

const ProgressCard = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const CardTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[4]};
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[2]};
`;

const LevelProgress = styled.div`
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const LevelText = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: ${soccerTheme.spacing[2]};
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: ${soccerTheme.colors.gray[200]};
  border-radius: ${soccerTheme.borderRadius.full};
  overflow: hidden;
`;

const ProgressFill = styled.div<{ percentage: number }>`
  height: 100%;
  width: ${props => props.percentage}%;
  background: linear-gradient(90deg, ${soccerTheme.colors.primary[400]} 0%, ${soccerTheme.colors.primary[600]} 100%);
  border-radius: ${soccerTheme.borderRadius.full};
  transition: width ${soccerTheme.animation.duration.normal} ${soccerTheme.animation.easing.out};
`;

const SkillGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: ${soccerTheme.spacing[4]};
`;

const SkillItem = styled.div`
  text-align: center;
  padding: ${soccerTheme.spacing[3]};
  background: ${soccerTheme.colors.gray[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
`;

const SkillLevel = styled.div`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[1]};
`;

const SkillLabel = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const AchievementsSection = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const AchievementGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: ${soccerTheme.spacing[4]};
`;

const AchievementItem = styled.div<{ earned: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${soccerTheme.spacing[4]};
  background: ${props => props.earned ? soccerTheme.colors.primary[50] : soccerTheme.colors.gray[100]};
  border-radius: ${soccerTheme.borderRadius.lg};
  opacity: ${props => props.earned ? 1 : 0.5};
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    transform: translateY(-2px);
  }
`;

const AchievementIcon = styled.div`
  font-size: 2rem;
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const AchievementName = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  color: ${soccerTheme.colors.gray[700]};
  text-align: center;
`;

const RecommendationsSection = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const RecommendationCard = styled.div`
  background: ${soccerTheme.colors.secondary[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[4]};
  border-left: 4px solid ${soccerTheme.colors.secondary[400]};
`;

const RecommendationTitle = styled.div`
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const RecommendationText = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[3]};
`;

export default function PlayerPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentLevel, setCurrentLevel] = useState(3);
  const [currentXP, setCurrentXP] = useState(450);
  const [xpToNextLevel, setXpToNextLevel] = useState(1000);

  const skills = [
    { name: 'Passing', level: 4 },
    { name: 'Shooting', level: 3 },
    { name: 'Dribbling', level: 3 },
    { name: 'Defense', level: 2 },
    { name: 'Fitness', level: 3 },
    { name: 'Teamwork', level: 4 }
  ];

  const achievements = [
    { name: 'First Goal', icon: '⚽', earned: true },
    { name: 'Team Player', icon: '🤝', earned: true },
    { name: 'Speed Demon', icon: '🏃', earned: false },
    { name: 'Perfect Attendance', icon: '📅', earned: false },
    { name: 'Leadership', icon: '👑', earned: false },
    { name: 'Skill Master', icon: '🏆', earned: false }
  ];

  const recommendations = [
    {
      title: 'Improve Passing Accuracy',
      text: 'Focus on weighted passes and first touch control. Practice the Basic Passing Drill 3x this week.',
      priority: 'high'
    },
    {
      title: 'Build Defensive Skills',
      text: 'Work on positioning and tackling technique. Try defensive positioning drills.',
      priority: 'medium'
    }
  ];

  const handlePointsEarned = (points: number, gameId: string) => {
    setCurrentXP(prev => {
      const newXP = prev + points;
      if (newXP >= xpToNextLevel) {
        setCurrentLevel(level => level + 1);
        setXpToNextLevel(xp => xp + 200); // Increase XP requirement for next level
        return newXP - xpToNextLevel;
      }
      return newXP;
    });
  };

  const handleAvatarUpdate = (avatarConfig: any) => {
    console.log('Avatar updated:', avatarConfig);
    // In a real app, this would save to the backend
  };

  return (
    <PlayerContainer>
      <Header>
        <HeaderContent>
          <PlayerInfo>
            <Avatar>⚽</Avatar>
            <PlayerDetails>
              <h1>Emma Johnson</h1>
              <p>Forward • Jersey #10 • Intermediate Level</p>
            </PlayerDetails>
          </PlayerInfo>
          <LevelBadge>Level {currentLevel}: Rising Star ⭐</LevelBadge>
        </HeaderContent>
      </Header>

      <Navigation>
        <NavContent>
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')}>
            🏠 Dashboard
          </NavItem>
          <NavItem active={activeTab === 'avatar'} onClick={() => setActiveTab('avatar')}>
            🎨 Avatar
          </NavItem>
          <NavItem active={activeTab === 'games'} onClick={() => setActiveTab('games')}>
            🎮 Games
          </NavItem>
          <NavItem active={activeTab === 'leaderboard'} onClick={() => setActiveTab('leaderboard')}>
            🏆 Leaderboard
          </NavItem>
        </NavContent>
      </Navigation>

      <MainContent>
        {activeTab === 'dashboard' && (
          <DashboardGrid>
            <ProgressCard>
              <CardTitle>⭐ Level Progress</CardTitle>
              <LevelProgress>
                <LevelText>
                  <span>Level {currentLevel}</span>
                  <span>{currentXP} / {xpToNextLevel} XP</span>
                </LevelText>
                <ProgressBar>
                  <ProgressFill percentage={(currentXP / xpToNextLevel) * 100} />
                </ProgressBar>
              </LevelProgress>

              <SkillGrid>
                {skills.map((skill, index) => (
                  <SkillItem key={index}>
                    <SkillLevel>{skill.level}</SkillLevel>
                    <SkillLabel>{skill.name}</SkillLabel>
                  </SkillItem>
                ))}
              </SkillGrid>
            </ProgressCard>

            <ProgressCard>
              <CardTitle>🏆 Recent Achievements</CardTitle>
              <AchievementGrid>
                {achievements.slice(0, 4).map((achievement, index) => (
                  <AchievementItem key={index} earned={achievement.earned}>
                    <AchievementIcon>{achievement.icon}</AchievementIcon>
                    <AchievementName>{achievement.name}</AchievementName>
                  </AchievementItem>
                ))}
              </AchievementGrid>
            </ProgressCard>
          </DashboardGrid>
        )}

        {activeTab === 'avatar' && (
          <AvatarCustomizer
            currentLevel={currentLevel}
            currentXP={currentXP}
            xpToNextLevel={xpToNextLevel}
            onAvatarUpdate={handleAvatarUpdate}
          />
        )}

        {activeTab === 'games' && (
          <SkillGames
            currentLevel={currentLevel}
            onPointsEarned={handlePointsEarned}
          />
        )}

        {activeTab === 'leaderboard' && (
          <Leaderboard currentPlayerId="player_1" />
        )}
      </MainContent>
    </PlayerContainer>
  );
}