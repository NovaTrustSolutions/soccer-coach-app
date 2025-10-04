'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const ParentContainer = styled.div`
  min-height: 100vh;
  background: ${soccerTheme.colors.background.secondary};
`;

const Header = styled.header`
  background: linear-gradient(135deg, ${soccerTheme.colors.secondary[400]} 0%, ${soccerTheme.colors.secondary[600]} 100%);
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

const ParentInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[4]};
`;

const ParentDetails = styled.div`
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

const ChildBadge = styled.div`
  background: ${soccerTheme.colors.text.light}20;
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[3]};
  border-radius: ${soccerTheme.borderRadius.full};
  font-size: ${soccerTheme.typography.fontSize.sm};
  backdrop-filter: blur(10px);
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
  color: ${props => props.active ? soccerTheme.colors.secondary[600] : soccerTheme.colors.gray[600]};
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    background: ${soccerTheme.colors.gray[50]};
    color: ${soccerTheme.colors.secondary[600]};
  }

  ${props => props.active && `
    background: ${soccerTheme.colors.secondary[50]};
    border-bottom: 2px solid ${soccerTheme.colors.secondary[600]};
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
  color: ${soccerTheme.colors.secondary[700]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const WelcomeText = styled.p`
  font-size: ${soccerTheme.typography.fontSize.lg};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const ChildGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${soccerTheme.spacing[6]};
  margin-bottom: ${soccerTheme.spacing[8]};
`;

const ChildCard = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
  border: 2px solid ${soccerTheme.colors.secondary[100]};
`;

const ChildHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const ChildAvatar = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: ${soccerTheme.colors.secondary[200]};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
`;

const ChildInfo = styled.div`
  flex: 1;

  h3 {
    font-size: ${soccerTheme.typography.fontSize.xl};
    font-weight: ${soccerTheme.typography.fontWeight.semibold};
    color: ${soccerTheme.colors.secondary[600]};
    margin: 0;
  }

  p {
    font-size: ${soccerTheme.typography.fontSize.sm};
    color: ${soccerTheme.colors.gray[600]};
    margin: 0;
  }
`;

const ProgressBar = styled.div<{ percentage: number }>`
  width: 100%;
  height: 6px;
  background: ${soccerTheme.colors.gray[200]};
  border-radius: ${soccerTheme.borderRadius.full};
  overflow: hidden;
  margin: ${soccerTheme.spacing[2]} 0;
`;

const ProgressFill = styled.div<{ percentage: number }>`
  height: 100%;
  width: ${props => props.percentage}%;
  background: linear-gradient(90deg, ${soccerTheme.colors.secondary[400]} 0%, ${soccerTheme.colors.secondary[600]} 100%);
  border-radius: ${soccerTheme.borderRadius.full};
  transition: width ${soccerTheme.animation.duration.normal} ${soccerTheme.animation.easing.out};
`;

const ScheduleSection = styled.section`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  margin-bottom: ${soccerTheme.spacing[8]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const SectionTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.secondary[700]};
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const ScheduleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${soccerTheme.spacing[4]};
`;

const ScheduleItem = styled.div`
  background: ${soccerTheme.colors.gray[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[4]};
  border-left: 4px solid ${soccerTheme.colors.secondary[400]};
`;

const ScheduleTitle = styled.div`
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.secondary[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const ScheduleDetail = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[1]};
`;

const CommunicationSection = styled.section`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const MessageItem = styled.div`
  background: ${soccerTheme.colors.gray[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[3]};
`;

const MessageSender = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.secondary[600]};
  margin-bottom: ${soccerTheme.spacing[1]};
`;

const MessageContent = styled.div`
  font-size: ${soccerTheme.typography.fontSize.base};
  color: ${soccerTheme.colors.gray[700]};
`;

const SnackSection = styled.section`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const SnackSchedule = styled.div`
  background: ${soccerTheme.colors.secondary[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const SnackDate = styled.div`
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.secondary[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const SnackStatus = styled.div<{ volunteered?: boolean }>`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${props => props.volunteered ? soccerTheme.colors.success : soccerTheme.colors.gray[600]};
  font-weight: ${props => props.volunteered ? soccerTheme.typography.fontWeight.semibold : 'normal'};
`;

export default function ParentPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const children = [
    {
      name: 'Emma Johnson',
      position: 'Forward',
      team: 'U12 Girls Premier',
      level: 3,
      progress: 75,
      nextGame: 'Saturday 10:00 AM',
      location: 'Main Field'
    }
  ];

  const schedule = [
    {
      title: 'Practice Session',
      date: 'Today 4:00 PM',
      location: 'Training Field A',
      type: 'practice'
    },
    {
      title: 'Game vs Eagles',
      date: 'Saturday 10:00 AM',
      location: 'Main Field',
      type: 'game'
    },
    {
      title: 'Team Meeting',
      date: 'Sunday 2:00 PM',
      location: 'Clubhouse',
      type: 'meeting'
    }
  ];

  const messages = [
    {
      sender: 'Coach Johnson',
      content: 'Great practice today! Emma showed excellent improvement in her passing.',
      time: '2 hours ago'
    },
    {
      sender: 'Team Manager',
      content: 'Snack schedule for next week is available. Please sign up!',
      time: '1 day ago'
    }
  ];

  const snackSchedule = [
    { date: 'Oct 15', volunteered: true, snack: 'Fruit & Granola Bars' },
    { date: 'Oct 22', volunteered: false, snack: 'Available' },
    { date: 'Oct 29', volunteered: false, snack: 'Available' }
  ];

  return (
    <ParentContainer>
      <Header>
        <HeaderContent>
          <ParentInfo>
            <ParentDetails>
              <h1>Johnson Family</h1>
              <p>Parents of Emma Johnson • U12 Girls Premier</p>
            </ParentDetails>
          </ParentInfo>
          <ChildBadge>👨‍👩‍👧‍👦 Family Portal</ChildBadge>
        </HeaderContent>
      </Header>

      <Navigation>
        <NavContent>
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')}>
            🏠 Dashboard
          </NavItem>
          <NavItem active={activeTab === 'progress'} onClick={() => setActiveTab('progress')}>
            📊 Progress
          </NavItem>
          <NavItem active={activeTab === 'schedule'} onClick={() => setActiveTab('schedule')}>
            📅 Schedule
          </NavItem>
          <NavItem active={activeTab === 'messages'} onClick={() => setActiveTab('messages')}>
            💬 Messages
          </NavItem>
          <NavItem active={activeTab === 'snacks'} onClick={() => setActiveTab('snacks')}>
            🍎 Snacks
          </NavItem>
        </NavContent>
      </Navigation>

      <MainContent>
        {activeTab === 'dashboard' && (
          <>
            <WelcomeSection>
              <WelcomeTitle>Welcome to the Parents Portal!</WelcomeTitle>
              <WelcomeText>
                Stay connected with your child's soccer journey and team activities.
              </WelcomeText>
            </WelcomeSection>

            <ChildGrid>
              {children.map((child, index) => (
                <ChildCard key={index}>
                  <ChildHeader>
                    <ChildAvatar>⚽</ChildAvatar>
                    <ChildInfo>
                      <h3>{child.name}</h3>
                      <p>{child.position} • {child.team}</p>
                    </ChildInfo>
                  </ChildHeader>

                  <div style={{ marginBottom: soccerTheme.spacing[4] }}>
                    <div style={{ fontSize: soccerTheme.typography.fontSize.sm, color: soccerTheme.colors.gray[600], marginBottom: soccerTheme.spacing[1] }}>
                      Level Progress: {child.level}/5
                    </div>
                    <ProgressBar>
                      <ProgressFill percentage={child.progress} />
                    </ProgressBar>
                  </div>

                  <div style={{ fontSize: soccerTheme.typography.fontSize.sm, color: soccerTheme.colors.gray[600] }}>
                    Next: {child.nextGame}
                    <br />
                    📍 {child.location}
                  </div>
                </ChildCard>
              ))}
            </ChildGrid>
          </>
        )}

        {activeTab === 'progress' && (
          <WelcomeSection>
            <WelcomeTitle>📊 Child's Progress</WelcomeTitle>
            <WelcomeText>
              Track your child's development and achievements.
            </WelcomeText>
            <WebButton
              title="View Detailed Report"
              variant="primary"
              size="lg"
            />
          </WelcomeSection>
        )}

        {activeTab === 'schedule' && (
          <ScheduleSection>
            <SectionTitle>📅 Upcoming Schedule</SectionTitle>
            <ScheduleGrid>
              {schedule.map((item, index) => (
                <ScheduleItem key={index}>
                  <ScheduleTitle>{item.title}</ScheduleTitle>
                  <ScheduleDetail>📅 {item.date}</ScheduleDetail>
                  <ScheduleDetail>📍 {item.location}</ScheduleDetail>
                </ScheduleItem>
              ))}
            </ScheduleGrid>
          </ScheduleSection>
        )}

        {activeTab === 'messages' && (
          <CommunicationSection>
            <SectionTitle>💬 Team Communication</SectionTitle>
            {messages.map((message, index) => (
              <MessageItem key={index}>
                <MessageSender>{message.sender}</MessageSender>
                <MessageContent>{message.content}</MessageContent>
              </MessageItem>
            ))}
            <WebButton
              title="Send Message"
              variant="outline"
              size="md"
            />
          </CommunicationSection>
        )}

        {activeTab === 'snacks' && (
          <SnackSection>
            <SectionTitle>🍎 Snack Schedule</SectionTitle>
            {snackSchedule.map((snack, index) => (
              <SnackSchedule key={index}>
                <SnackDate>{snack.date}</SnackDate>
                <SnackStatus volunteered={snack.volunteered}>
                  {snack.volunteered ? `✅ ${snack.snack}` : `❓ ${snack.snack}`}
                </SnackStatus>
              </SnackSchedule>
            ))}
            <WebButton
              title="Volunteer for Snacks"
              variant="primary"
              size="lg"
            />
          </SnackSection>
        )}
      </MainContent>
    </ParentContainer>
  );
}