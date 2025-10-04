'use client';

import { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { WebButton, soccerTheme } from '@soccer-coach/design-system';

const GamesContainer = styled.div`
  background: ${soccerTheme.colors.background.primary};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[6]};
  box-shadow: ${soccerTheme.shadows.md};
`;

const GamesHeader = styled.div`
  text-align: center;
  margin-bottom: ${soccerTheme.spacing[6]};
`;

const Title = styled.h3`
  font-size: ${soccerTheme.typography.fontSize['2xl']};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[700]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const Subtitle = styled.p`
  font-size: ${soccerTheme.typography.fontSize.base};
  color: ${soccerTheme.colors.gray[600]};
  margin: 0;
`;

const GamesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: ${soccerTheme.spacing[6]};
`;

const GameCard = styled.div<{ unlocked: boolean }>`
  background: ${props => props.unlocked ? soccerTheme.colors.background.primary : soccerTheme.colors.gray[100]};
  border: 2px solid ${props => props.unlocked ? soccerTheme.colors.primary[200] : soccerTheme.colors.gray[300]};
  border-radius: ${soccerTheme.borderRadius.xl};
  padding: ${soccerTheme.spacing[5]};
  text-align: center;
  transition: all ${soccerTheme.animation.duration.normal} ${soccerTheme.animation.easing.out};
  cursor: ${props => props.unlocked ? 'pointer' : 'not-allowed'};
  opacity: ${props => props.unlocked ? 1 : 0.6};

  &:hover {
    ${props => props.unlocked && `
      transform: translateY(-4px);
      box-shadow: ${soccerTheme.shadows.lg};
      border-color: ${soccerTheme.colors.primary[400]};
    `}
  }
`;

const GameIcon = styled.div`
  font-size: 3rem;
  margin-bottom: ${soccerTheme.spacing[3]};
`;

const GameTitle = styled.h4`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.semibold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[2]};
`;

const GameDescription = styled.p`
  font-size: ${soccerTheme.typography.fontSize.base};
  color: ${soccerTheme.colors.gray[600]};
  margin-bottom: ${soccerTheme.spacing[4]};
  line-height: ${soccerTheme.typography.lineHeight.relaxed};
`;

const GameStats = styled.div`
  display: flex;
  justify-content: center;
  gap: ${soccerTheme.spacing[4]};
  margin-bottom: ${soccerTheme.spacing[4]};
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: ${soccerTheme.typography.fontSize.lg};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[600]};
`;

const StatLabel = styled.div`
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
`;

const LockOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.1);
  border-radius: ${soccerTheme.borderRadius.xl};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
`;

const LockMessage = styled.div`
  background: ${soccerTheme.colors.background.primary};
  padding: ${soccerTheme.spacing[2]} ${soccerTheme.spacing[4]};
  border-radius: ${soccerTheme.borderRadius.md};
  font-size: ${soccerTheme.typography.fontSize.sm};
  color: ${soccerTheme.colors.gray[600]};
  box-shadow: ${soccerTheme.shadows.md};
`;

// Skill game components
const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
`;

const Ball = styled.div`
  width: 30px;
  height: 30px;
  background: ${soccerTheme.colors.primary[600]};
  border-radius: 50%;
  position: absolute;
  animation: ${bounce} 1s infinite;
  cursor: pointer;
`;

const Target = styled.div`
  width: 60px;
  height: 60px;
  border: 3px solid ${soccerTheme.colors.primary[400]};
  border-radius: 50%;
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
`;

const GameArea = styled.div`
  width: 100%;
  height: 200px;
  background: linear-gradient(135deg, ${soccerTheme.colors.primary[50]} 0%, ${soccerTheme.colors.primary[100]} 100%);
  border-radius: ${soccerTheme.borderRadius.lg};
  position: relative;
  overflow: hidden;
  margin: ${soccerTheme.spacing[4]} 0;
`;

const ScoreDisplay = styled.div`
  font-size: ${soccerTheme.typography.fontSize.xl};
  font-weight: ${soccerTheme.typography.fontWeight.bold};
  color: ${soccerTheme.colors.primary[600]};
  margin-bottom: ${soccerTheme.spacing[3]};
`;

const GameControls = styled.div`
  display: flex;
  gap: ${soccerTheme.spacing[3]};
  justify-content: center;
`;

interface SkillGame {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: number;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  component: string;
}

interface SkillGamesProps {
  currentLevel: number;
  onPointsEarned?: (points: number, gameId: string) => void;
}

export const SkillGames = ({ currentLevel, onPointsEarned }: SkillGamesProps) => {
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [gameScores, setGameScores] = useState<{ [gameId: string]: number }>({});

  const games: SkillGame[] = [
    {
      id: 'ball_control',
      name: 'Ball Control Master',
      description: 'Keep the ball in the air as long as possible!',
      icon: '⚽',
      unlockedAt: 1,
      difficulty: 'easy',
      points: 10,
      component: 'BallControlGame'
    },
    {
      id: 'accuracy_shooter',
      name: 'Accuracy Shooter',
      description: 'Hit the targets with precision shots',
      icon: '🎯',
      unlockedAt: 2,
      difficulty: 'medium',
      points: 15,
      component: 'AccuracyGame'
    },
    {
      id: 'speed_dribbler',
      name: 'Speed Dribbler',
      description: 'Navigate through cones as fast as possible',
      icon: '🏃‍♀️',
      unlockedAt: 3,
      difficulty: 'hard',
      points: 20,
      component: 'SpeedGame'
    },
    {
      id: 'team_player',
      name: 'Team Player',
      description: 'Pass to teammates in perfect timing',
      icon: '🤝',
      unlockedAt: 4,
      difficulty: 'medium',
      points: 18,
      component: 'TeamGame'
    },
    {
      id: 'champion_challenge',
      name: 'Champion Challenge',
      description: 'Ultimate test of all your soccer skills',
      icon: '🏆',
      unlockedAt: 5,
      difficulty: 'hard',
      points: 25,
      component: 'ChampionGame'
    }
  ];

  const handleGameComplete = (gameId: string, score: number) => {
    setGameScores(prev => ({ ...prev, [gameId]: score }));

    const game = games.find(g => g.id === gameId);
    if (game && onPointsEarned) {
      onPointsEarned(game.points, gameId);
    }

    setSelectedGame(null);
  };

  const BallControlGame = () => {
    const [score, setScore] = useState(0);
    const [gameActive, setGameActive] = useState(false);

    const handleBallClick = () => {
      if (gameActive) {
        setScore(prev => prev + 1);
      }
    };

    const startGame = () => {
      setScore(0);
      setGameActive(true);
      setTimeout(() => setGameActive(false), 10000); // 10 second game
    };

    return (
      <div>
        <ScoreDisplay>Score: {score}</ScoreDisplay>
        <GameArea onClick={handleBallClick}>
          <Ball style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
        </GameArea>
        <GameControls>
          <WebButton
            title={gameActive ? "Playing..." : "Start Game"}
            variant="primary"
            onClick={startGame}
            disabled={gameActive}
          />
        </GameControls>
      </div>
    );
  };

  const AccuracyGame = () => {
    const [score, setScore] = useState(0);
    const [targets, setTargets] = useState<{ id: number; x: number; y: number; hit: boolean }[]>([]);

    useEffect(() => {
      const newTargets = Array.from({ length: 5 }, (_, i) => ({
        id: i,
        x: Math.random() * 80 + 10,
        y: Math.random() * 60 + 20,
        hit: false
      }));
      setTargets(newTargets);
    }, []);

    const handleTargetClick = (targetId: number) => {
      setTargets(prev => prev.map(t =>
        t.id === targetId ? { ...t, hit: true } : t
      ));
      setScore(prev => prev + 1);
    };

    return (
      <div>
        <ScoreDisplay>Targets Hit: {score}/5</ScoreDisplay>
        <GameArea>
          {targets.map(target => (
            <Target
              key={target.id}
              style={{
                left: `${target.x}%`,
                top: `${target.y}%`,
                opacity: target.hit ? 0.3 : 1
              }}
              onClick={() => !target.hit && handleTargetClick(target.id)}
            >
              {target.hit ? '✅' : '🎯'}
            </Target>
          ))}
        </GameArea>
        <GameControls>
          <WebButton
            title="Reset Targets"
            variant="outline"
            onClick={() => {
              const newTargets = Array.from({ length: 5 }, (_, i) => ({
                id: i,
                x: Math.random() * 80 + 10,
                y: Math.random() * 60 + 20,
                hit: false
              }));
              setTargets(newTargets);
              setScore(0);
            }}
          />
        </GameControls>
      </div>
    );
  };

  if (selectedGame) {
    const game = games.find(g => g.id === selectedGame);
    if (!game) return null;

    return (
      <GamesContainer>
        <div style={{ textAlign: 'center', marginBottom: soccerTheme.spacing[6] }}>
          <WebButton
            title="← Back to Games"
            variant="outline"
            onClick={() => setSelectedGame(null)}
          />
        </div>

        <GamesHeader>
          <GameIcon>{game.icon}</GameIcon>
          <Title>{game.name}</Title>
          <Subtitle>{game.description}</Subtitle>
        </GamesHeader>

        {game.id === 'ball_control' && <BallControlGame />}
        {game.id === 'accuracy_shooter' && <AccuracyGame />}

        <div style={{ textAlign: 'center', marginTop: soccerTheme.spacing[6] }}>
          <p style={{ color: soccerTheme.colors.gray[600] }}>
            Complete the challenge to earn <strong>{game.points} XP</strong>!
          </p>
        </div>
      </GamesContainer>
    );
  }

  return (
    <GamesContainer>
      <GamesHeader>
        <Title>🎮 Skill Games & Challenges</Title>
        <Subtitle>Level up your soccer skills with fun interactive games!</Subtitle>
      </GamesHeader>

      <GamesGrid>
        {games.map((game) => {
          const isUnlocked = currentLevel >= game.unlockedAt;
          const bestScore = gameScores[game.id] || 0;

          return (
            <div key={game.id} style={{ position: 'relative' }}>
              <GameCard
                unlocked={isUnlocked}
                onClick={() => isUnlocked && setSelectedGame(game.id)}
              >
                <GameIcon>{game.icon}</GameIcon>
                <GameTitle>{game.name}</GameTitle>
                <GameDescription>{game.description}</GameDescription>

                <GameStats>
                  <StatItem>
                    <StatValue>{game.points}</StatValue>
                    <StatLabel>XP</StatLabel>
                  </StatItem>
                  <StatItem>
                    <StatValue>{bestScore}</StatValue>
                    <StatLabel>Best</StatLabel>
                  </StatItem>
                </GameStats>

                <WebButton
                  title={isUnlocked ? "Play Now" : `Unlock at Level ${game.unlockedAt}`}
                  variant={isUnlocked ? "primary" : "outline"}
                  size="sm"
                  disabled={!isUnlocked}
                  onClick={() => isUnlocked && setSelectedGame(game.id)}
                />
              </GameCard>

              {!isUnlocked && (
                <LockOverlay>
                  <LockMessage>
                    🔒 Unlock at Level {game.unlockedAt}
                  </LockMessage>
                </LockOverlay>
              )}
            </div>
          );
        })}
      </GamesGrid>
    </GamesContainer>
  );
};