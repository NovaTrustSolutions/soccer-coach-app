'use client';

import { useState } from 'react';
import styled from 'styled-components';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const PlannerContainer = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const PlannerHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const Title = styled.h2`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin: 0;
`;

const SessionForm = styled.div`
  background: ${soccerTheme.colors.gray[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[6]};
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  color: ${soccerTheme.colors.gray[700]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const Input = styled.input`
  padding: ${soccerTheme.spacing[3]};
  border: 1px solid ${soccerTheme.colors.gray[300]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.base};
  background: ${soccerTheme.colors.background.primary};
  color: ${soccerTheme.colors.gray[700];

  &:focus {
    outline: none;
    border-color: ${soccerTheme.colors.primary[500]};
    box-shadow: 0 0 0 3px ${soccerTheme.colors.primary[100]};
  }
`;

const TextArea = styled.textarea`
  padding: ${soccerTheme.spacing[3]};
  border: 1px solid ${soccerTheme.colors.gray[300]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.base};
  background: ${soccerTheme.colors.background.primary};
  color: ${soccerTheme.colors.gray[700]};
  min-height: 100px;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: ${soccerTheme.colors.primary[500]};
    box-shadow: 0 0 0 3px ${soccerTheme.colors.primary[100]};
  }
`;

const Select = styled.select`
  padding: ${soccerTheme.spacing[3]};
  border: 1px solid ${soccerTheme.colors.gray[300]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.base};
  background: ${soccerTheme.colors.background.primary};
  color: ${soccerTheme.colors.gray[700];

  &:focus {
    outline: none;
    border-color: ${soccerTheme.colors.primary[500]};
    box-shadow: 0 0 0 3px ${soccerTheme.colors.primary[100]};
  }
`;

const SessionBuilder = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[6]};
  align-items: flex-start;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const SelectedDrillsSection = styled.div`
  flex: 1;
  background: ${soccerTheme.colors.gray[50]};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[5]};
`;

const SectionTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const DrillSequence = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${soccerTheme.spacing[3]};
`;

const SequenceItem = styled.div<{ isDragging?: boolean }>`
  background: ${soccerTheme.colors.background.primary};
  border: 1px solid ${soccerTheme.colors.gray[200]};
  border-radius: ${soccerTheme.borderRadius.md};
  padding: ${soccerTheme.spacing[4]};
  display: flex;
  justify-content: space-between;
  align-items: center;
  opacity: ${props => props.isDragging ? 0.5 : 1};
  cursor: move;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    border-color: ${soccerTheme.colors.primary[300]};
    box-shadow: ${soccerTheme.shadows.sm};
  }
`;

const SequenceInfo = styled.div`
  flex: 1;
`;

const SequenceName = styled.div`
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[1]};
`;

const SequenceDetails = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
  display: flex;
  gap: ${soccerTheme.spacing[3]};
`;

const SequenceActions = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[2]};
`;

const EmptySequence = styled.div`
  text-align: center;
  padding: ${soccerTheme.spacing[8]};
  color: ${soccerTheme.colors.gray[500]};
`;

const EmptyIcon = styled.div`
  font-size: 3rem;
  margin-bottom: ${soccerTheme.spacing[3]};
`;

const EmptyText = styled.p`
  font-size: ${soccerTheme.typography.fontSize.base};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const SessionPreview = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[5]};
  border: 1px solid ${soccerTheme.colors.gray[200]};
`;

const PreviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const PreviewTitle = styled.h4`
  font-size: ${soccerTheme.typography.fontSize.lg};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin: 0;
`;

const SessionSummary = styled.div`
  background: ${soccerTheme.colors.primary[50]};
  border-radius: ${soccerTheme.borderRadius.md};
  padding: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const SummaryItem = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: ${soccerTheme.spacing[2]};
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const SummaryValue = styled.span`
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  color: ${soccerTheme.colors.primary[600]};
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

interface SessionPlannerProps {
  selectedDrills: Drill[];
  onSessionCreate?: (session: PracticeSession) => void;
  onSessionUpdate?: (session: PracticeSession) => void;
}

export const SessionPlanner = ({
  selectedDrills,
  onSessionCreate,
  onSessionUpdate
}) => {
  const [session, setSession] = useState<Partial<PracticeSession>>({
    title: '',
    description: '',
    teamId: '',
    scheduledDate: '',
    startTime: '',
    endTime: '',
    location: '',
    drills: []
  });

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Initialize session drills when selectedDrills changes
  React.useEffect(() => {
    if (selectedDrills.length > 0 && session.drills?.length === 0) {
      const sequencedDrills = selectedDrills.map((drill, index) => ({
        ...drill,
        sequenceOrder: index + 1,
        notes: ''
      }));
      setSession(prev => ({ ...prev, drills: sequencedDrills }));
    }
  }, [selectedDrills, session.drills?.length]);

  const handleInputChange = (field: keyof PracticeSession, value: string) => {
    setSession(prev => ({ ...prev, [field]: value }));
  };

  const handleDrillMove = (fromIndex: number, toIndex: number) => {
    if (!session.drills) return;

    const newDrills = [...session.drills];
    const [movedDrill] = newDrills.splice(fromIndex, 1);
    newDrills.splice(toIndex, 0, movedDrill);

    // Update sequence orders
    const updatedDrills = newDrills.map((drill, index) => ({
      ...drill,
      sequenceOrder: index + 1
    }));

    setSession(prev => ({ ...prev, drills: updatedDrills }));
  };

  const handleDrillNotesChange = (drillIndex: number, notes: string) => {
    if (!session.drills) return;

    const updatedDrills = session.drills.map((drill, index) =>
      index === drillIndex ? { ...drill, notes } : drill
    );

    setSession(prev => ({ ...prev, drills: updatedDrills }));
  };

  const handleRemoveDrill = (drillIndex: number) => {
    if (!session.drills) return;

    const updatedDrills = session.drills
      .filter((_, index) => index !== drillIndex)
      .map((drill, index) => ({ ...drill, sequenceOrder: index + 1 }));

    setSession(prev => ({ ...prev, drills: updatedDrills }));
  };

  const calculateTotalDuration = (): number => {
    return session.drills?.reduce((total, drill) => total + drill.durationMinutes, 0) || 0;
  };

  const handleCreateSession = () => {
    if (!session.title || !session.drills || session.drills.length === 0) {
      alert('Please provide a session title and select at least one drill.');
      return;
    }

    const newSession: PracticeSession = {
      id: `session_${Date.now()}`,
      title: session.title,
      description: session.description || '',
      teamId: session.teamId || 'team_1',
      scheduledDate: session.scheduledDate || new Date().toISOString().split('T')[0],
      startTime: session.startTime || '16:00',
      endTime: session.endTime || '17:30',
      location: session.location || 'Main Field',
      drills: session.drills
    };

    if (onSessionCreate) {
      onSessionCreate(newSession);
    }

    // Reset form
    setSession({
      title: '',
      description: '',
      teamId: '',
      scheduledDate: '',
      startTime: '',
      endTime: '',
      location: '',
      drills: []
    });
  };

  const totalDuration = calculateTotalDuration();

  return (
    <PlannerContainer>
      <PlannerHeader>
        <Title>📅 Session Planner</Title>
        <WebButton
          title="Save Session"
          variant="primary"
          size="lg"
          onClick={handleCreateSession}
        />
      </PlannerHeader>

      <SessionBuilder>
        <div style={{ flex: 2 }}>
          <SessionForm>
            <FormGrid>
              <FormGroup>
                <Label htmlFor="title">Session Title *</Label>
                <Input
                  id="title"
                  type="text"
                  placeholder="e.g., U12 Passing & Shooting"
                  value={session.title || ''}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="scheduledDate">Date</Label>
                <Input
                  id="scheduledDate"
                  type="date"
                  value={session.scheduledDate || ''}
                  onChange={(e) => handleInputChange('scheduledDate', e.target.value)}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="startTime">Start Time</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={session.startTime || ''}
                  onChange={(e) => handleInputChange('startTime', e.target.value)}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="endTime">End Time</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={session.endTime || ''}
                  onChange={(e) => handleInputChange('endTime', e.target.value)}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  type="text"
                  placeholder="e.g., Main Field"
                  value={session.location || ''}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor="teamId">Team</Label>
                <Select
                  id="teamId"
                  value={session.teamId || ''}
                  onChange={(e) => handleInputChange('teamId', e.target.value)}
                >
                  <option value="">Select Team</option>
                  <option value="team_1">U12 Girls Premier</option>
                  <option value="team_2">U10 Boys Development</option>
                </Select>
              </FormGroup>
            </FormGrid>

            <FormGroup>
              <Label htmlFor="description">Description</Label>
              <TextArea
                id="description"
                placeholder="Describe the session objectives and focus areas..."
                value={session.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
              />
            </FormGroup>
          </SessionForm>

          <SelectedDrillsSection>
            <SectionTitle>Selected Drills ({session.drills?.length || 0})</SectionTitle>

            {!session.drills || session.drills.length === 0 ? (
              <EmptySequence>
                <EmptyIcon>📋</EmptyIcon>
                <EmptyText>No drills selected yet.</EmptyText>
                <EmptyText>Select drills from the library to build your session.</EmptyText>
              </EmptySequence>
            ) : (
              <DrillSequence>
                {session.drills.map((drill, index) => (
                  <SequenceItem key={`${drill.id}-${index}`}>
                    <SequenceInfo>
                      <SequenceName>
                        {drill.sequenceOrder}. {drill.name}
                      </SequenceName>
                      <SequenceDetails>
                        <span>⏱️ {drill.durationMinutes} min</span>
                        <span>🏷️ {drill.category}</span>
                        <span>⭐ {drill.skillLevel}</span>
                      </SequenceDetails>
                    </SequenceInfo>

                    <SequenceActions>
                      <Input
                        type="text"
                        placeholder="Notes..."
                        value={drill.notes || ''}
                        onChange={(e) => handleDrillNotesChange(index, e.target.value)}
                        style={{
                          width: '150px',
                          fontSize: soccerTheme.typography.fontSize.sm,
                          padding: soccerTheme.spacing[2]
                        }}
                      />
                      <WebButton
                        title="🗑️"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveDrill(index)}
                      />
                    </SequenceActions>
                  </SequenceItem>
                ))}
              </DrillSequence>
            )}
          </SelectedDrillsSection>
        </div>

        <div style={{ flex: 1 }}>
          <SessionPreview>
            <PreviewHeader>
              <PreviewTitle>📋 Session Preview</PreviewTitle>
            </PreviewHeader>

            <SessionSummary>
              <SummaryItem>
                <span>Total Drills:</span>
                <SummaryValue>{session.drills?.length || 0}</SummaryValue>
              </SummaryItem>
              <SummaryItem>
                <span>Total Duration:</span>
                <SummaryValue>{totalDuration} minutes</SummaryValue>
              </SummaryItem>
              <SummaryItem>
                <span>Estimated End:</span>
                <SummaryValue>
                  {session.startTime ?
                    (() => {
                      const [hours, minutes] = session.startTime.split(':');
                      const endMinutes = parseInt(minutes) + totalDuration;
                      const endHours = parseInt(hours) + Math.floor(endMinutes / 60);
                      const finalMinutes = endMinutes % 60;
                      return `${endHours.toString().padStart(2, '0')}:${finalMinutes.toString().padStart(2, '0')}`;
                    })() : '--:--'
                  }
                </SummaryValue>
              </SummaryItem>
            </SessionSummary>

            {session.drills && session.drills.length > 0 && (
              <div>
                <h5 style={{
                  fontSize: soccerTheme.typography.fontSize.base,
                  fontWeight: soccerTheme.typography.fontWeight.semibold,
                  color: soccerTheme.colors.primary[600],
                  marginBottom: soccerTheme.spacing[3]
                }}>
                  Drill Sequence:
                </h5>
                {session.drills.map((drill, index) => (
                  <div key={index} style={{
                    fontSize: soccerTheme.typography.fontSize.sm,
                    color: soccerTheme.colors.gray[600],
                    marginBottom: soccerTheme.spacing[1]
                  }}>
                    {drill.sequenceOrder}. {drill.name} ({drill.durationMinutes} min)
                  </div>
                ))}
              </div>
            )}
          </SessionPreview>
        </div>
      </SessionBuilder>
    </PlannerContainer>
  );
};