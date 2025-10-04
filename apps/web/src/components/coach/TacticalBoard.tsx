'use client';

import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const BoardContainer = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const BoardHeader = styled.div`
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

const FormationSelector = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[3]};
  align-items: center;
`;

const FormationButton = styled.button<{ active?: boolean }>`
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
    background: ${props => props.active ? soccerTheme.colors.primary[700] : soccerTheme.colors.primary[50]};
  }
`;

const SoccerField = styled.div`
  width: 100%;
  height: 500px;
  background: linear-gradient(135deg, #4CAF50 0%, #66BB6A 100%);
  border: 4px solid ${soccerTheme.colors.text.light};
  border-radius: ${soccerTheme.borderRadius.lg};
  position: relative;
  overflow: hidden;
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const FieldMarkings = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
`;

const CenterLine = styled.div`
  position: absolute;
  top: 0;
  left: 50%;
  width: 2px;
  height: 100%;
  background: ${soccerTheme.colors.text.light};
  transform: translateX(-50%);
`;

const CenterCircle = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 80px;
  height: 80px;
  border: 2px solid ${soccerTheme.colors.text.light};
  border-radius: 50%;
  transform: translate(-50%, -50%);
`;

const CenterSpot = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6px;
  height: 6px;
  background: ${soccerTheme.colors.text.light};
  border-radius: 50%;
  transform: translate(-50%, -50%);
`;

const GoalArea = styled.div<{ side: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  ${props => props.side}: 0;
  width: 60px;
  height: 160px;
  border: 2px solid ${soccerTheme.colors.text.light};
  border-${props => props.side}: none;
  transform: translateY(-50%);
`;

const PenaltyArea = styled.div<{ side: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  ${props => props.side}: 0;
  width: 140px;
  height: 320px;
  border: 2px solid ${soccerTheme.colors.text.light};
  border-${props => props.side}: none;
  transform: translateY(-50%);
`;

const Goal = styled.div<{ side: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  ${props => props.side}: -4px;
  width: 8px;
  height: 80px;
  background: ${soccerTheme.colors.text.light};
  transform: translateY(-50%);
`;

const PlayerPosition = styled.div<{ x: number; y: number; isDragging?: boolean }>`
  position: absolute;
  top: ${props => props.y}%;
  left: ${props => props.x}%;
  width: 40px;
  height: 40px;
  background: ${soccerTheme.colors.primary[600]};
  color: ${soccerTheme.colors.text.light};
  border: 2px solid ${soccerTheme.colors.text.light};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${soccerTheme.typography.fontSize.sm};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  cursor: move;
  user-select: none;
  transform: translate(-50%, -50%);
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};
  z-index: ${props => props.isDragging ? 1000 : 10};

  &:hover {
    background: ${soccerTheme.colors.primary[700]};
    transform: translate(-50%, -50%) scale(1.1);
    box-shadow: ${soccerTheme.shadows.lg};
  }
`;

const PlayerLabel = styled.div`
  position: absolute;
  top: -25px;
  left: 50%;
  transform: translateX(-50%);
  background: ${soccerTheme.colors.gray[800]};
  color: ${soccerTheme.colors.text.light};
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[2]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.xs};
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  ${PlayerPosition}:hover & {
    opacity: 1;
  }
`;

const PositionLabel = styled.div`
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  color: ${soccerTheme.colors.text.light};
  font-size: ${soccerTheme.typography.fontSize.xs};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
  pointer-events: none;
`;

const PlayerSelector = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[5]};
  border: 1px solid ${soccerTheme.colors.gray[200]};
`;

const SelectorTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const PlayerList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: ${soccerTheme.spacing[3]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const PlayerItem = styled.div<{ selected?: boolean }>`
  padding: ${soccerTheme.spacing[3]};
  border: 2px solid ${props => props.selected ? soccerTheme.colors.primary[500] : soccerTheme.colors.gray[300]};
  border-radius: ${soccerTheme.borderRadius.md};
  background: ${props => props.selected ? soccerTheme.colors.primary[50] : soccerTheme.colors.background.primary};
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    border-color: ${soccerTheme.colors.primary[400]};
    background: ${soccerTheme.colors.primary[50]};
  }
`;

const PlayerInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PlayerName = styled.div`
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.medium};
  color: ${soccerTheme.colors.primary[600]};
`;

const PlayerPositionText = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const TacticsPanel = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.lg};
  padding: ${soccerTheme.spacing[5]};
  border: 1px solid ${soccerTheme.colors.gray[200]};
`;

const TacticsTitle = styled.h3`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const TacticsSection = styled.div`
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const TacticsSectionTitle = styled.h4`
  font-size: ${soccerTheme.typography.fontSize.base};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.gray[700]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const TacticsList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${soccerTheme.spacing[2]};
`;

const TacticTag = styled.span<{ selected?: boolean }>`
  padding: ${soccerTheme.spacing[1]} ${soccerTheme.spacing[3]};
  background: ${props => props.selected ? soccerTheme.colors.primary[100] : soccerTheme.colors.gray[100]};
  color: ${props => props.selected ? soccerTheme.colors.primary[700] : soccerTheme.colors.gray[600]};
  border-radius: ${soccerTheme.borderRadius.full};
  font-size: ${soccerTheme.typography.fontSize.sm};
  cursor: pointer;
  transition: all ${soccerTheme.animation.duration.fast} ${soccerTheme.animation.easing.out};

  &:hover {
    background: ${soccerTheme.colors.primary[100]};
    color: ${soccerTheme.colors.primary[700]};
  }
`;

interface Formation {
  id: string;
  name: string;
  positions: {
    [key: string]: {
      x: number;
      y: number;
      role: string;
    };
  };
  style: 'attacking' | 'balanced' | 'defensive';
}

interface Player {
  id: string;
  name: string;
  position: string;
}

interface TacticalBoardProps {
  onFormationSave?: (formation: any) => void;
  initialFormation?: Formation;
}

export const TacticalBoard = ({ onFormationSave, initialFormation }: TacticalBoardProps) => {
  const [selectedFormation, setSelectedFormation] = useState<Formation | null>(initialFormation || null);
  const [playerPositions, setPlayerPositions] = useState<{ [playerId: string]: { position: string; x: number; y: number } }>({});
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [draggedPlayer, setDraggedPlayer] = useState<string | null>(null);
  const [tactics, setTactics] = useState({
    attacking: [] as string[],
    defensive: [] as string[],
    setPieces: [] as string[]
  });

  const fieldRef = useRef<HTMLDivElement>(null);

  // Available formations
  const formations: Formation[] = [
    {
      id: 'formation_1',
      name: '4-4-2',
      style: 'balanced',
      positions: {
        'GK': { x: 50, y: 95, role: 'Goalkeeper' },
        'LB': { x: 15, y: 75, role: 'Left Back' },
        'CB1': { x: 35, y: 75, role: 'Center Back' },
        'CB2': { x: 65, y: 75, role: 'Center Back' },
        'RB': { x: 85, y: 75, role: 'Right Back' },
        'LM': { x: 20, y: 50, role: 'Left Midfield' },
        'CM1': { x: 40, y: 50, role: 'Central Midfield' },
        'CM2': { x: 60, y: 50, role: 'Central Midfield' },
        'RM': { x: 80, y: 50, role: 'Right Midfield' },
        'ST1': { x: 35, y: 20, role: 'Striker' },
        'ST2': { x: 65, y: 20, role: 'Striker' }
      }
    },
    {
      id: 'formation_2',
      name: '4-3-3',
      style: 'attacking',
      positions: {
        'GK': { x: 50, y: 95, role: 'Goalkeeper' },
        'LB': { x: 15, y: 75, role: 'Left Back' },
        'CB1': { x: 35, y: 75, role: 'Center Back' },
        'CB2': { x: 65, y: 75, role: 'Center Back' },
        'RB': { x: 85, y: 75, role: 'Right Back' },
        'CDM': { x: 50, y: 60, role: 'Defensive Midfield' },
        'CM1': { x: 35, y: 45, role: 'Central Midfield' },
        'CM2': { x: 65, y: 45, role: 'Central Midfield' },
        'LW': { x: 20, y: 25, role: 'Left Wing' },
        'ST': { x: 50, y: 20, role: 'Striker' },
        'RW': { x: 80, y: 25, role: 'Right Wing' }
      }
    },
    {
      id: 'formation_3',
      name: '3-5-2',
      style: 'defensive',
      positions: {
        'GK': { x: 50, y: 95, role: 'Goalkeeper' },
        'CB1': { x: 25, y: 75, role: 'Center Back' },
        'CB2': { x: 50, y: 75, role: 'Center Back' },
        'CB3': { x: 75, y: 75, role: 'Center Back' },
        'LWB': { x: 10, y: 55, role: 'Left Wing Back' },
        'CM1': { x: 30, y: 50, role: 'Central Midfield' },
        'CM2': { x: 50, y: 50, role: 'Central Midfield' },
        'CM3': { x: 70, y: 50, role: 'Central Midfield' },
        'RWB': { x: 90, y: 55, role: 'Right Wing Back' },
        'ST1': { x: 35, y: 20, role: 'Striker' },
        'ST2': { x: 65, y: 20, role: 'Striker' }
      }
    }
  ];

  // Available players
  const availablePlayers: Player[] = [
    { id: 'player_1', name: 'Emma Johnson', position: 'Forward' },
    { id: 'player_2', name: 'Sophia Williams', position: 'Midfielder' },
    { id: 'player_3', name: 'Olivia Brown', position: 'Defender' },
    { id: 'player_4', name: 'Ava Davis', position: 'Goalkeeper' },
    { id: 'player_5', name: 'Mia Wilson', position: 'Midfielder' }
  ];

  const attackingTactics = ['High Press', 'Quick Transitions', 'Width in Attack', 'Through Balls', 'Overlaps'];
  const defensiveTactics = ['Low Block', 'High Press', 'Compact Shape', 'Man Marking', 'Zonal Defense'];
  const setPieceTactics = ['Short Corners', 'Long Throws', 'Mixed Free Kicks', 'Quick Free Kicks'];

  const handleFormationSelect = (formation: Formation) => {
    setSelectedFormation(formation);
    setPlayerPositions({});
  };

  const handlePlayerDrop = (playerId: string, position: string) => {
    if (!selectedFormation) return;

    const formationPosition = selectedFormation.positions[position];
    if (formationPosition) {
      setPlayerPositions(prev => ({
        ...prev,
        [playerId]: {
          position,
          x: formationPosition.x,
          y: formationPosition.y
        }
      }));
    }
  };

  const handlePositionDrag = (playerId: string, newX: number, newY: number) => {
    setPlayerPositions(prev => ({
      ...prev,
      [playerId]: {
        ...prev[playerId],
        x: Math.max(5, Math.min(95, newX)),
        y: Math.max(5, Math.min(95, newY))
      }
    }));
  };

  const handleTacticToggle = (category: keyof typeof tactics, tactic: string) => {
    setTactics(prev => ({
      ...prev,
      [category]: prev[category].includes(tactic)
        ? prev[category].filter(t => t !== tactic)
        : [...prev[category], tactic]
    }));
  };

  const handleSaveFormation = () => {
    if (!selectedFormation) return;

    const formationData = {
      formation: selectedFormation,
      playerPositions,
      tactics,
      name: `${selectedFormation.name} - Custom Setup`
    };

    if (onFormationSave) {
      onFormationSave(formationData);
    }

    console.log('Formation saved:', formationData);
  };

  return (
    <BoardContainer>
      <BoardHeader>
        <Title>⚽ Tactical Board</Title>

        <FormationSelector>
          {formations.map(formation => (
            <FormationButton
              key={formation.id}
              active={selectedFormation?.id === formation.id}
              onClick={() => handleFormationSelect(formation)}
            >
              {formation.name}
            </FormationButton>
          ))}
        </FormationSelector>
      </BoardHeader>

      <div style={{ display: 'flex', gap: soccerTheme.spacing[6], alignItems: 'flex-start' }}>
        <div style={{ flex: 2 }}>
          <SoccerField ref={fieldRef}>
            <FieldMarkings>
              <CenterLine />
              <CenterCircle />
              <CenterSpot />
              <GoalArea side="left" />
              <GoalArea side="right" />
              <PenaltyArea side="left" />
              <PenaltyArea side="right" />
              <Goal side="left" />
              <Goal side="right" />
            </FieldMarkings>

            {selectedFormation && Object.entries(selectedFormation.positions).map(([position, coords]) => {
              const assignedPlayer = Object.entries(playerPositions).find(([_, pos]) => pos.position === position);
              const isAssigned = !!assignedPlayer;

              return (
                <PlayerPosition
                  key={position}
                  x={coords.x}
                  y={coords.y}
                  style={{
                    background: isAssigned ? soccerTheme.colors.secondary[500] : soccerTheme.colors.gray[400],
                    opacity: isAssigned ? 1 : 0.3
                  }}
                  onClick={() => setSelectedPosition(position)}
                >
                  {isAssigned ? assignedPlayer[0].substring(7, 9).toUpperCase() : position}
                  <PlayerLabel>
                    {isAssigned ? availablePlayers.find(p => p.id === assignedPlayer[0])?.name : coords.role}
                  </PlayerLabel>
                  <PositionLabel>{position}</PositionLabel>
                </PlayerPosition>
              );
            })}

            {Object.entries(playerPositions).map(([playerId, position]) => (
              <PlayerPosition
                key={`player-${playerId}`}
                x={position.x}
                y={position.y}
                isDragging={draggedPlayer === playerId}
                onMouseDown={() => setDraggedPlayer(playerId)}
              >
                {playerId.substring(7, 9).toUpperCase()}
                <PlayerLabel>
                  {availablePlayers.find(p => p.id === playerId)?.name}
                </PlayerLabel>
                <PositionLabel>{position.position}</PositionLabel>
              </PlayerPosition>
            ))}
          </SoccerField>

          <div style={{ textAlign: 'center' }}>
            <WebButton
              title="Save Formation"
              variant="primary"
              size="lg"
              onClick={handleSaveFormation}
              disabled={!selectedFormation}
            />
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <PlayerSelector>
            <SelectorTitle>👥 Assign Players</SelectorTitle>
            <PlayerList>
              {availablePlayers.map(player => {
                const isAssigned = Object.keys(playerPositions).includes(player.id);

                return (
                  <PlayerItem
                    key={player.id}
                    selected={isAssigned}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('playerId', player.id);
                    }}
                  >
                    <PlayerInfo>
                      <div>
                        <PlayerName>{player.name}</PlayerName>
                        <PlayerPositionText>{player.position}</PlayerPositionText>
                      </div>
                      <div style={{
                        fontSize: soccerTheme.typography.fontSize.sm,
                        color: isAssigned ? soccerTheme.colors.success : soccerTheme.colors.gray[400]
                      }}>
                        {isAssigned ? '✓' : '○'}
                      </div>
                    </PlayerInfo>
                  </PlayerItem>
                );
              })}
            </PlayerList>
          </PlayerSelector>

          <TacticsPanel>
            <TacticsTitle>🎯 Team Tactics</TacticsTitle>

            <TacticsSection>
              <TacticsSectionTitle>Attacking</TacticsSectionTitle>
              <TacticsList>
                {attackingTactics.map(tactic => (
                  <TacticTag
                    key={tactic}
                    selected={tactics.attacking.includes(tactic)}
                    onClick={() => handleTacticToggle('attacking', tactic)}
                  >
                    {tactic}
                  </TacticTag>
                ))}
              </TacticsList>
            </TacticsSection>

            <TacticsSection>
              <TacticsSectionTitle>Defensive</TacticsSectionTitle>
              <TacticsList>
                {defensiveTactics.map(tactic => (
                  <TacticTag
                    key={tactic}
                    selected={tactics.defensive.includes(tactic)}
                    onClick={() => handleTacticToggle('defensive', tactic)}
                  >
                    {tactic}
                  </TacticTag>
                ))}
              </TacticsList>
            </TacticsSection>

            <TacticsSection>
              <TacticsSectionTitle>Set Pieces</TacticsSectionTitle>
              <TacticsList>
                {setPieceTactics.map(tactic => (
                  <TacticTag
                    key={tactic}
                    selected={tactics.setPieces.includes(tactic)}
                    onClick={() => handleTacticToggle('setPieces', tactic)}
                  >
                    {tactic}
                  </TacticTag>
                ))}
              </TacticsList>
            </TacticsSection>
          </TacticsPanel>
        </div>
      </div>
    </BoardContainer>
  );
};