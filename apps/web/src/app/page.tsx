'use client';

import { useState, useEffect } from 'react';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';
import styled from 'styled-components';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, ${soccerTheme.colors.primary[50]} 0%, ${soccerTheme.colors.background.primary} 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${soccerTheme.spacing[8]};
`;

const Header = styled.header`
  text-align: center;
  margin-bottom: ${soccerTheme.spacing[12]};
`;

const Title = styled.h1`
  font-size: ${soccerTheme.typography.fontSize['4xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[800]};
  margin-bottom: ${soccerTheme.spacing[4]};
  font-family: ${soccerTheme.typography.fontFamily.primary};
`;

const Subtitle = styled.p`
  font-size: ${soccerTheme.typography.fontSize.xl};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[8]};
  max-width: 600px;
`;

const PortalGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${soccerTheme.spacing[8]};
  max-width: 1200px;
  width: 100%;
  margin-bottom: ${soccerTheme.spacing[12]};
`;

const PortalCard = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[8]};
  box-shadow: ${soccerTheme.shadows.lg};
  text-align: center;
  transition: all ${soccerTheme.animation.duration.normal} ${soccerTheme.animation.easing.out};
  border: 2px solid transparent;

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${soccerTheme.shadows['2xl']};
    border-color: ${soccerTheme.colors.primary[200]};
  }
`;

const PortalIcon = styled.div`
  font-size: 4rem;
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const PortalTitle = styled.h2`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[700]};
  margin-bottom: ${soccerTheme.spacing[3]};
`;

const PortalDescription = styled.p`
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[6]};
  line-height: ${soccerTheme.typography.lineHeight.relaxed};
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const FeatureItem = styled.li`
  display: flex;
  align-items: center;
  margin-bottom: ${soccerTheme.spacing[2]};
  color: ${soccerTheme.colors.gray[700]};

  &::before {
    content: '⚽';
    margin-right: ${soccerTheme.spacing[2]};
    color: ${soccerTheme.colors.primary[500]};
  }
`;

const Footer = styled.footer`
  text-align: center;
  color: ${soccerTheme.colors.gray[500]};
  font-size: ${soccerTheme.typography.fontSize.sm};
`;

type UserRole = 'coach' | 'player' | 'parent';

interface PortalConfig {
  id: UserRole;
  title: string;
  icon: string;
  description: string;
  features: string[];
  color: string;
}

const portals: PortalConfig[] = [
  {
    id: 'coach',
    title: 'Coaches Portal',
    icon: '👨‍💼',
    description: 'Professional coaching tools for planning, managing, and developing your team',
    features: [
      'Interactive drill library',
      'Practice session planner',
      'Player performance analytics',
      'Team communication hub',
      'Match strategy tools'
    ],
    color: '#2E7D32'
  },
  {
    id: 'player',
    title: 'Players Portal',
    icon: '⚽',
    description: 'Track your progress, earn achievements, and become a soccer superstar',
    features: [
      'Personal skill tracking',
      'Achievement badges & XP',
      'AI-powered drill recommendations',
      'Progress visualization',
      'Team challenges & leaderboards'
    ],
    color: '#4CAF50'
  },
  {
    id: 'parent',
    title: 'Parents Portal',
    icon: '👨‍👩‍👧‍👦',
    description: 'Stay connected with your child\'s soccer journey and team activities',
    features: [
      'Progress reports & highlights',
      'Practice & game schedules',
      'Coach communication',
      'Snack schedule coordination',
      'Team announcements'
    ],
    color: '#66BB6A'
  }
];

export default function HomePage() {
  const [selectedPortal, setSelectedPortal] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handlePortalSelection = async (portalId: UserRole) => {
    setIsLoading(true);

    // Simulate authentication check
    setTimeout(() => {
      setSelectedPortal(portalId);
      setIsLoading(false);

      // In a real app, this would redirect to the appropriate portal
      console.log(`Navigating to ${portalId} portal`);
    }, 1000);
  };

  if (selectedPortal) {
    return (
      <Container>
        <Header>
          <Title>Welcome to {portals.find(p => p.id === selectedPortal)?.title}!</Title>
          <Subtitle>
            Redirecting you to your personalized dashboard...
          </Subtitle>
        </Header>
        <WebButton
          title="Continue to Portal"
          variant="primary"
          size="lg"
          loading={isLoading}
          onClick={() => window.location.href = `/${selectedPortal}`}
        />
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>⚽ Soccer Coach Pro</Title>
        <Subtitle>
          The most advanced soccer coaching platform for coaches, players, and parents
        </Subtitle>
      </Header>

      <PortalGrid>
        {portals.map((portal) => (
          <PortalCard key={portal.id}>
            <PortalIcon>{portal.icon}</PortalIcon>
            <PortalTitle>{portal.title}</PortalTitle>
            <PortalDescription>{portal.description}</PortalDescription>

            <FeatureList>
              {portal.features.map((feature, index) => (
                <FeatureItem key={index}>{feature}</FeatureItem>
              ))}
            </FeatureList>

            <WebButton
              title={`Enter ${portal.title}`}
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => handlePortalSelection(portal.id)}
              loading={isLoading}
              style={{
                backgroundColor: portal.color,
                borderColor: portal.color,
              }}
            />
          </PortalCard>
        ))}
      </PortalGrid>

      <Footer>
        <p>© 2024 Soccer Coach Pro. Built with ❤️ for the soccer community.</p>
      </Footer>
    </Container>
  );
}