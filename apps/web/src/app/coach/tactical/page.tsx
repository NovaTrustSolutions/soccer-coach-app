'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { TacticalBoard } from '@/components/coach/TacticalBoard';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const TacticalContainer = styled.div`
  min-height: 100vh;
  background: ${soccerTheme.colors.background.secondary};
  padding: ${soccerTheme.spacing[8]};
`;

const TacticalHeader = styled.header`
  max-width: 1400px;
  margin: 0 auto ${soccerTheme.spacing[8]};
  text-align: center;
`;

const PageTitle = styled.h1`
  font-size: ${soccerTheme.typography.fontSize['4xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const PageDescription = styled.p`
  font-size: ${soccerTheme.typography.fontSize.xl};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[6]};
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const ContentContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

const SavedFormations = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  margin-top: ${soccerTheme.spacing[8]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const SectionTitle = styled.h2`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const FormationsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: ${soccerTheme.spacing[4]};
`;

const FormationCard = styled.div`
  background: ${soccerTheme.colors.gray[50]};
  border: 1px solid ${soccerTheme.colors.gray[200]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[4]};
  transition: all ${soccerTheme.animation.duration.normal} ${soccerTheme.animation.easing.out};

  &:hover {
    border-color: ${soccerTheme.colors.primary[300]};
    box-shadow: ${soccerTheme.shadows.md};
  }
`;

const FormationName = styled.div`
  font-size: ${soccerTheme.typography.fontSize.lg};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const FormationStyle = styled.div<{ style: string }>`
  display: inline-block;
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[2]};
  border-radius: ${soccerTheme.borderRadius.full};
  font-size: ${soccerTheme.typography.fontSize.xs};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  background: ${props => {
    switch (props.style) {
      case 'attacking': return soccerTheme.colors.error + '20';
      case 'defensive': return soccerTheme.colors.info + '20';
      default: return soccerTheme.colors.warning + '20';
    }
  }};
  color: ${props => {
    switch (props.style) {
      case 'attacking': return soccerTheme.colors.error;
      case 'defensive': return soccerTheme.colors.info;
      default: return soccerTheme.colors.warning;
    }
  }};
  margin-bottom: ${soccerTheme.spacing[3]};
`;

const FormationPositions = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[3]};
`;

const MiniField = styled.div`
  width: 100%;
  height: 120px;
  background: ${soccerTheme.colors.primary[100]};
  border: 2px solid ${soccerTheme.colors.primary[300]};
  border-radius: ${soccerTheme.borderRadius.md};
  position: relative;
  margin-bottom: ${soccerTheme.spacing[3]};
`;

const MiniPosition = styled.div<{ x: number; y: number }>`
  position: absolute;
  top: ${props => props.y}%;
  left: ${props => props.x}%;
  width: 12px;
  height: 12px;
  background: ${soccerTheme.colors.primary[600]};
  border: 1px solid ${soccerTheme.colors.text.light};
  border-radius: 50%;
  transform: translate(-50%, -50%);
`;

const FormationActions = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[2]};
`;

interface SavedFormation {
  id: string;
  name: string;
  formation: {
    name: string;
    style: string;
    positions: { [key: string]: { x: number; y: number } };
  };
  playerPositions: { [playerId: string]: { position: string; x: number; y: number } };
  tactics: {
    attacking: string[];
    defensive: string[];
    setPieces: string[];
  };
  createdAt: Date;
}

export default function TacticalPage() {
  const [savedFormations, setSavedFormations] = useState<SavedFormation[]>([
    {
      id: 'saved_1',
      name: '4-3-3 - Attacking Setup',
      formation: {
        name: '4-3-3',
        style: 'attacking',
        positions: {
          'GK': { x: 50, y: 95 },
          'LB': { x: 15, y: 75 },
          'CB1': { x: 35, y: 75 },
          'CB2': { x: 65, y: 75 },
          'RB': { x: 85, y: 75 },
          'CDM': { x: 50, y: 60 },
          'CM1': { x: 35, y: 45 },
          'CM2': { x: 65, y: 45 },
          'LW': { x: 20, y: 25 },
          'ST': { x: 50, y: 20 },
          'RW': { x: 80, y: 25 }
        }
      },
      playerPositions: {
        'player_1': { position: 'ST', x: 50, y: 20 },
        'player_2': { position: 'LW', x: 20, y: 25 },
        'player_3': { position: 'RW', x: 80, y: 25 }
      },
      tactics: {
        attacking: ['High Press', 'Quick Transitions'],
        defensive: ['Medium Block'],
        setPieces: ['Short Corners']
      },
      createdAt: new Date()
    }
  ]);

  const handleFormationSave = (formationData: any) => {
    const newFormation: SavedFormation = {
      id: `saved_${Date.now()}`,
      name: formationData.name,
      formation: formationData.formation,
      playerPositions: formationData.playerPositions,
      tactics: formationData.tactics,
      createdAt: new Date()
    };

    setSavedFormations(prev => [newFormation, ...prev]);
  };

  const handleLoadFormation = (formation: SavedFormation) => {
    // In a real app, this would load the formation into the tactical board
    console.log('Loading formation:', formation);
  };

  const handleDeleteFormation = (formationId: string) => {
    setSavedFormations(prev => prev.filter(f => f.id !== formationId));
  };

  return (
    <TacticalContainer>
      <TacticalHeader>
        <PageTitle>⚽ Tactical Board</PageTitle>
        <PageDescription>
          Design formations, assign players, and plan match strategies with our interactive tactical tools
        </PageDescription>
      </TacticalHeader>

      <ContentContainer>
        <TacticalBoard onFormationSave={handleFormationSave} />

        <SavedFormations>
          <SectionTitle>💾 Saved Formations</SectionTitle>

          {savedFormations.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: soccerTheme.spacing[8],
              color: soccerTheme.colors.gray[500]
            }}>
              <div style={{ fontSize: '3rem', marginBottom: soccerTheme.spacing[4] }}>📋</div>
              <p>No saved formations yet</p>
              <p style={{ fontSize: soccerTheme.typography.fontSize.sm }}>
                Create and save formations using the tactical board above
              </p>
            </div>
          ) : (
            <FormationsGrid>
              {savedFormations.map((formation) => (
                <FormationCard key={formation.id}>
                  <FormationName>{formation.name}</FormationName>
                  <FormationStyle style={formation.formation.style}>
                    {formation.formation.style.charAt(0).toUpperCase() + formation.formation.style.slice(1)}
                  </FormationStyle>

                  <FormationPositions>
                    {Object.keys(formation.formation.positions).length} positions •
                    {Object.keys(formation.playerPositions).length} players assigned
                  </FormationPositions>

                  <MiniField>
                    {Object.entries(formation.formation.positions).map(([position, coords]) => (
                      <MiniPosition key={position} x={coords.x} y={coords.y} />
                    ))}
                  </MiniField>

                  <div style={{
                    fontSize: soccerTheme.typography.fontSize.sm,
                    color: soccerTheme.colors.gray[600],
                    marginBottom: soccerTheme.spacing[3]
                  }}>
                    <strong>Tactics:</strong> {formation.tactics.attacking.join(', ')}
                  </div>

                  <FormationActions>
                    <WebButton
                      title="Load"
                      variant="outline"
                      size="sm"
                      onClick={() => handleLoadFormation(formation)}
                    />
                    <WebButton
                      title="🗑️"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteFormation(formation.id)}
                    />
                  </FormationActions>
                </FormationCard>
              ))}
            </FormationsGrid>
          )}
        </SavedFormations>
      </ContentContainer>
    </TacticalContainer>
  );
}