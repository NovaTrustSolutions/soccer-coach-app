'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const CoachContainer = styled.div`
  min-height: 100vh;
  background: ${soccerTheme.colors.background.secondary};
`;

const Header = styled.header`
  background: ${soccerTheme.colors.primary[600]};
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

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[3]};
`;

const LogoIcon = styled.div`
  font-size: 2rem;
`;

const LogoText = styled.div`
  h1 {
    font-size: ${soccerTheme.typography.fontSize['2xl']};
    font-weight: ${soccerTheme.typography.fontWeight.bold};
    margin: 0;
  }

  p {
    font-size: ${soccerTheme.typography.fontSize.sm};
    opacity: 0.9;
    margin: 0;
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[4]};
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

const WelcomeSection = styled.section`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[8]};
  margin-bottom: ${soccerTheme.spacing[8]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const WelcomeTitle = styled.h2`
  font-size: ${soccerTheme.typography.fontSize['3xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const WelcomeText = styled.p`
  font-size: ${soccerTheme.typography.fontSize.lg};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${soccerTheme.spacing[6]};
  margin-top: ${soccerTheme.spacing[8]};
`;

const ActionCard = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
  transition: all ${soccerTheme.animation.duration.normal} ${soccerTheme.animation.easing.out};

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${soccerTheme.shadows.lg};
  }
`;

const ActionIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const ActionTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const ActionDescription = styled.p`
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const StatsSection = styled.section`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[8]};
  margin-bottom: ${soccerTheme.spacing[8]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const SectionTitle = styled.h2`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${soccerTheme.spacing[6]};
`;

const StatCard = styled.div`
  background: ${soccerTheme.colors.primary[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[6]};
  text-align: center;
  border: 1px solid ${soccerTheme.colors.primary[100]};
`;

const StatNumber = styled.div`
  font-size: ${soccerTheme.typography.fontSize['3xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const StatLabel = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
`;

export default function CoachPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const quickActions = [
    {
      icon: '📚',
      title: 'Drill Library',
      description: 'Browse and create training drills',
      action: () => console.log('Navigate to drill library')
    },
    {
      icon: '📅',
      title: 'Practice Planner',
      description: 'Schedule and organize training sessions',
      action: () => console.log('Navigate to practice planner')
    },
    {
      icon: '👥',
      title: 'Player Management',
      description: 'Track player progress and statistics',
      action: () => console.log('Navigate to player management')
    },
    {
      icon: '⚽',
      title: 'Match Tools',
      description: 'Tactical boards and game management',
      action: () => console.log('Navigate to match tools')
    }
  ];

  const stats = [
    { label: 'Active Players', value: 15 },
    { label: 'This Week\'s Practices', value: 3 },
    { label: 'Upcoming Games', value: 2 },
    { label: 'Team Achievements', value: 8 }
  ];

  return (
    <CoachContainer>
      <Header>
        <HeaderContent>
          <Logo>
            <LogoIcon>⚽</LogoIcon>
            <LogoText>
              <h1>Soccer Coach Pro</h1>
              <p>Professional Coaching Platform</p>
            </LogoText>
          </Logo>
          <UserInfo>
            <span>Welcome, Coach Johnson!</span>
            <WebButton
              title="Profile"
              variant="outline"
              size="sm"
              style={{
                borderColor: soccerTheme.colors.text.light,
                color: soccerTheme.colors.text.light
              }}
            />
          </UserInfo>
        </HeaderContent>
      </Header>

      <Navigation>
        <NavContent>
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')}>
            🏠 Dashboard
          </NavItem>
          <NavItem active={activeTab === 'drills'} onClick={() => setActiveTab('drills')}>
            📚 Drills
          </NavItem>
          <NavItem active={activeTab === 'players'} onClick={() => setActiveTab('players')}>
            👥 Players
          </NavItem>
          <NavItem active={activeTab === 'matches'} onClick={() => setActiveTab('matches')}>
            ⚽ Matches
          </NavItem>
          <NavItem active={activeTab === 'communication'} onClick={() => setActiveTab('communication')}>
            💬 Communication
          </NavItem>
        </NavContent>
      </Navigation>

      <MainContent>
        {activeTab === 'dashboard' && (
          <>
            <WelcomeSection>
              <WelcomeTitle>Welcome back, Coach!</WelcomeTitle>
              <WelcomeText>
                Ready to take your team to the next level? Here's what's happening with your team today.
              </WelcomeText>

              <QuickActions>
                {quickActions.map((action, index) => (
                  <ActionCard key={index}>
                    <ActionIcon>{action.icon}</ActionIcon>
                    <ActionTitle>{action.title}</ActionTitle>
                    <ActionDescription>{action.description}</ActionDescription>
                    <WebButton
                      title="Open"
                      variant="outline"
                      size="sm"
                      onClick={action.action}
                    />
                  </ActionCard>
                ))}
              </QuickActions>
            </WelcomeSection>

            <StatsSection>
              <SectionTitle>Team Overview</SectionTitle>
              <StatsGrid>
                {stats.map((stat, index) => (
                  <StatCard key={index}>
                    <StatNumber>{stat.value}</StatNumber>
                    <StatLabel>{stat.label}</StatLabel>
                  </StatCard>
                ))}
              </StatsGrid>
            </StatsSection>
          </>
        )}

        {activeTab === 'drills' && (
          <WelcomeSection>
            <WelcomeTitle>📚 Drill Library</WelcomeTitle>
            <WelcomeText>
              Access hundreds of professional drills and create custom training sessions.
            </WelcomeText>
            <WebButton
              title="Browse Drills"
              variant="primary"
              size="lg"
              onClick={() => window.location.href = '/coach/drills'}
            />
          </WelcomeSection>
        )}

        {activeTab === 'players' && (
          <WelcomeSection>
            <WelcomeTitle>Player Management</WelcomeTitle>
            <WelcomeText>
              Track player progress, update statistics, and monitor individual development.
            </WelcomeText>
            <WebButton
              title="View Players"
              variant="primary"
              size="lg"
            />
          </WelcomeSection>
        )}

        {activeTab === 'matches' && (
          <WelcomeSection>
            <WelcomeTitle>⚽ Match Tools</WelcomeTitle>
            <WelcomeText>
              Plan formations, track game events, and analyze match performance.
            </WelcomeText>
            <WebButton
              title="Tactical Board"
              variant="primary"
              size="lg"
              onClick={() => window.location.href = '/coach/tactical'}
              style={{ marginRight: soccerTheme.spacing[4] }}
            />
            <WebButton
              title="Game Management"
              variant="outline"
              size="lg"
            />
          </WelcomeSection>
        )}

        {activeTab === 'communication' && (
          <WelcomeSection>
            <WelcomeTitle>Team Communication</WelcomeTitle>
            <WelcomeText>
              Send announcements, schedule reminders, and keep everyone connected.
            </WelcomeText>
            <WebButton
              title="View Messages"
              variant="primary"
              size="lg"
            />
          </WelcomeSection>
        )}
      </MainContent>
    </CoachContainer>
  );
}