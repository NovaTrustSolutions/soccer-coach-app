'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { DrillLibrary } from '@/components/coach/DrillLibrary';
import { SessionPlanner } from '@/components/coach/SessionPlanner';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const DrillsContainer = styled.div`
  min-height: 100vh;
  background: ${soccerTheme.colors.background.secondary};
  padding: ${soccerTheme.spacing[8]};
`;

const DrillsHeader = styled.header`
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

const InterfaceToggle = styled.div`
  display: flex;
  justify-content: center;
  gap: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[8]};
  background: ${soccerTheme.colors.background.primary};
  padding: ${soccerTheme.spacing[4]};
  border-radius: ${soccerTheme.borderRadius.lg};
  box-shadow: ${soccerTheme.shadows.sm};
`;

const ToggleButton = styled.button<{ active?: boolean }>`
  padding: ${soccerTheme.spacing[3]} ${soccerTheme.spacing[6]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  border: 1px solid ${soccerTheme.colors.gray[300]};
  background: ${props => props.active ? soccerTheme.colors.primary[600] : soccerTheme.colors.background.primary};
  color: ${props => props.active ? soccerTheme.colors.text.light : soccerTheme.colors.gray[600]};
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    background: ${props => props.active ? soccerTheme.colors.primary[700] : soccerTheme.colors.gray[50]};
  }
`;

const ContentContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

const SplitView = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${soccerTheme.spacing[8]};
  align-items: start;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
    gap: ${soccerTheme.spacing[6]};
  }
`;

const SectionCard = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  box-shadow: ${soccerTheme.shadows.md};
  overflow: hidden;
`;

const SectionHeader = styled.div`
  background: ${soccerTheme.colors.primary[600]};
  color: ${soccerTheme.colors.text.light};
  padding: ${soccerTheme.spacing[4]} ${soccerTheme.spacing[6]};
`;

const SectionTitle = styled.h2`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  margin: 0;
  display: flex;
  align-items: center;
  gap: ${soccerTheme.spacing[2]};
`;

interface Drill {
  id: string;
  name: string;
  durationMinutes: number;
  category: string;
  skillLevel: string;
}

interface PracticeSession {
  id: string;
  title: string;
  description: string;
  teamId: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  location: string;
  drills: (Drill & { sequenceOrder: number; notes?: string })[];
}

type InterfaceMode = 'browse' | 'plan';

export default function DrillsPage() {
  const [interfaceMode, setInterfaceMode] = useState<InterfaceMode>('browse');
  const [selectedDrills, setSelectedDrills] = useState<Drill[]>([]);
  const [createdSession, setCreatedSession] = useState<PracticeSession | null>(null);

  const handleDrillSelect = (drill: Drill) => {
    setSelectedDrills(prev => {
      const exists = prev.find(d => d.id === drill.id);
      if (exists) {
        return prev.filter(d => d.id !== drill.id);
      } else {
        return [...prev, drill];
      }
    });
  };

  const handleSessionCreate = (session: PracticeSession) => {
    setCreatedSession(session);
    setInterfaceMode('browse'); // Switch back to browse mode
    setSelectedDrills([]); // Clear selection

    // In a real app, this would save to the backend
    console.log('Session created:', session);
  };

  const handleStartPlanning = () => {
    setInterfaceMode('plan');
  };

  return (
    <DrillsContainer>
      <DrillsHeader>
        <PageTitle>⚽ Practice Planning Center</PageTitle>
        <PageDescription>
          Create engaging practice sessions with our comprehensive drill library and intelligent session planner
        </PageDescription>

        <InterfaceToggle>
          <ToggleButton
            active={interfaceMode === 'browse'}
            onClick={() => setInterfaceMode('browse')}
          >
            📚 Browse Drills
          </ToggleButton>
          <ToggleButton
            active={interfaceMode === 'plan'}
            onClick={() => setInterfaceMode('plan')}
          >
            📅 Plan Session
          </ToggleButton>
        </InterfaceToggle>
      </DrillsHeader>

      <ContentContainer>
        {interfaceMode === 'browse' ? (
          <SplitView>
            <SectionCard>
              <SectionHeader>
                <SectionTitle>📚 Drill Library</SectionTitle>
              </SectionHeader>
              <div style={{ padding: soccerTheme.spacing[6] }}>
                <DrillLibrary
                  onDrillSelect={handleDrillSelect}
                  onCreateSession={() => setInterfaceMode('plan')}
                />
              </div>
            </SectionCard>

            <SectionCard>
              <SectionHeader>
                <SectionTitle>🎯 Selected Drills ({selectedDrills.length})</SectionTitle>
              </SectionHeader>
              <div style={{ padding: soccerTheme.spacing[6] }}>
                {selectedDrills.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: soccerTheme.spacing[8],
                    color: soccerTheme.colors.gray[500]
                  }}>
                    <div style={{ fontSize: '3rem', marginBottom: soccerTheme.spacing[4] }}>🎯</div>
                    <p>No drills selected</p>
                    <p style={{ fontSize: soccerTheme.typography.fontSize.sm }}>
                      Select drills from the library to start planning your session
                    </p>
                  </div>
                ) : (
                  <div>
                    {selectedDrills.map((drill, index) => (
                      <div key={drill.id} style={{
                        padding: soccerTheme.spacing[3],
                        background: soccerTheme.colors.gray[50],
                        borderRadius: soccerTheme.borderRadius.md,
                        marginBottom: soccerTheme.spacing[2],
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div>
                          <div style={{
                            fontSize: soccerTheme.typography.fontSize.base,
                            fontWeight: soccerTheme.typography.fontWeight.medium,
                            color: soccerTheme.colors.primary[600]
                          }}>
                            {index + 1}. {drill.name}
                          </div>
                          <div style={{
                            fontSize: soccerTheme.typography.fontSize.sm,
                            color: soccerTheme.colors.gray[600]
                          }}>
                            {drill.durationMinutes} min • {drill.category} • {drill.skillLevel}
                          </div>
                        </div>
                        <WebButton
                          title="Remove"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDrillSelect(drill)}
                        />
                      </div>
                    ))}

                    <div style={{
                      marginTop: soccerTheme.spacing[6],
                      padding: soccerTheme.spacing[4],
                      background: soccerTheme.colors.primary[50],
                      borderRadius: soccerTheme.borderRadius.md,
                      textAlign: 'center'
                    }}>
                      <div style={{
                        fontSize: soccerTheme.typography.fontSize.lg,
                        fontWeight: soccerTheme.typography.fontWeight.semibold,
                        color: soccerTheme.colors.primary[600],
                        marginBottom: soccerTheme.spacing[2]
                      }}>
                        Total Duration: {selectedDrills.reduce((total, drill) => total + drill.durationMinutes, 0)} minutes
                      </div>
                      <WebButton
                        title="Start Planning Session"
                        variant="primary"
                        size="lg"
                        onClick={handleStartPlanning}
                      />
                    </div>
                  </div>
                )}
              </div>
            </SectionCard>
          </SplitView>
        ) : (
          <SectionCard>
            <SectionHeader>
              <SectionTitle>📅 Session Planner</SectionTitle>
            </SectionHeader>
            <div style={{ padding: soccerTheme.spacing[6] }}>
              <SessionPlanner
                selectedDrills={selectedDrills}
                onSessionCreate={handleSessionCreate}
              />
            </div>
          </SectionCard>
        )}

        {createdSession && (
          <SectionCard style={{ marginTop: soccerTheme.spacing[8] }}>
            <SectionHeader style={{ background: soccerTheme.colors.success }}>
              <SectionTitle>✅ Session Created Successfully!</SectionTitle>
            </SectionHeader>
            <div style={{ padding: soccerTheme.spacing[6] }}>
              <div style={{
                background: soccerTheme.colors.success + '20',
                border: `1px solid ${soccerTheme.colors.success}`,
                borderRadius: soccerTheme.borderRadius.md,
                padding: soccerTheme.spacing[4],
                marginBottom: soccerTheme.spacing[4]
              }}>
                <h3 style={{
                  color: soccerTheme.colors.success,
                  margin: `0 0 ${soccerTheme.spacing[2]} 0`,
                  fontSize: soccerTheme.typography.fontSize.xl
                }}>
                  {createdSession.title}
                </h3>
                <p style={{ color: soccerTheme.colors.gray[600], margin: 0 }}>
                  {createdSession.drills.length} drills • {createdSession.drills.reduce((total, drill) => total + drill.durationMinutes, 0)} minutes
                </p>
              </div>

              <div style={{ textAlign: 'center' }}>
                <WebButton
                  title="Create Another Session"
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    setCreatedSession(null);
                    setSelectedDrills([]);
                  }}
                  style={{ marginRight: soccerTheme.spacing[4] }}
                />
                <WebButton
                  title="View Session Details"
                  variant="primary"
                  size="lg"
                  onClick={() => console.log('View session details:', createdSession)}
                />
              </div>
            </div>
          </SectionCard>
        )}
      </ContentContainer>
    </DrillsContainer>
  );
}