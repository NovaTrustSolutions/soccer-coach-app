import { logger } from '../utils/logger';

export interface Formation {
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
  description: string;
}

export interface TacticalBoard {
  id: string;
  name: string;
  teamId: string;
  formation: Formation;
  playerPositions: {
    [playerId: string]: {
      position: string;
      x: number;
      y: number;
    };
  };
  tactics: {
    attacking: string[];
    defensive: string[];
    setPieces: string[];
  };
  createdBy: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GameEvent {
  id: string;
  gameId: string;
  type: 'goal' | 'assist' | 'substitution' | 'yellow_card' | 'red_card' | 'injury' | 'timeout';
  playerId?: string;
  playerInId?: string; // For substitutions
  playerOutId?: string; // For substitutions
  teamId: string;
  minute: number;
  description?: string;
  coordinates?: {
    x: number;
    y: number;
  };
  createdAt: Date;
}

export interface Lineup {
  id: string;
  gameId: string;
  teamId: string;
  formation: Formation;
  starters: {
    [position: string]: string; // position -> playerId
  };
  substitutes: string[]; // Array of player IDs
  captainId?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GameStats {
  gameId: string;
  teamId: string;
  score: {
    home: number;
    away: number;
  };
  possession: number; // Percentage
  shots: {
    total: number;
    onTarget: number;
  };
  passes: {
    total: number;
    completed: number;
    accuracy: number;
  };
  fouls: number;
  yellowCards: number;
  redCards: number;
  corners: number;
  offside: number;
  updatedAt: Date;
}

export class MatchdayService {
  // Mock formations library
  private formations: Formation[] = [
    {
      id: 'formation_1',
      name: '4-4-2',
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
      },
      style: 'balanced',
      description: 'Classic 4-4-2 formation with two strikers and balanced midfield'
    },
    {
      id: 'formation_2',
      name: '4-3-3',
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
      },
      style: 'attacking',
      description: 'Modern 4-3-3 formation with three forwards and solid midfield'
    },
    {
      id: 'formation_3',
      name: '3-5-2',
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
      },
      style: 'defensive',
      description: 'Defensive 3-5-2 formation with three center backs and wing backs'
    }
  ];

  // Mock tactical boards
  private tacticalBoards: TacticalBoard[] = [
    {
      id: 'board_1',
      name: 'Attacking Setup',
      teamId: 'team_1',
      formation: this.formations[1], // 4-3-3
      playerPositions: {
        'player_1': { position: 'ST', x: 50, y: 20 },
        'player_2': { position: 'LW', x: 20, y: 25 },
        'player_3': { position: 'RW', x: 80, y: 25 }
      },
      tactics: {
        attacking: ['High press', 'Quick transitions', 'Width in attack'],
        defensive: ['Medium block', 'Compact shape'],
        setPieces: ['Short corners', 'Mixed free kicks']
      },
      createdBy: 'coach_1',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Mock game events
  private gameEvents: GameEvent[] = [
    {
      id: 'event_1',
      gameId: 'game_1',
      type: 'goal',
      playerId: 'player_1',
      teamId: 'team_1',
      minute: 23,
      description: 'Great finish from outside the box',
      coordinates: { x: 75, y: 30 },
      createdAt: new Date()
    },
    {
      id: 'event_2',
      gameId: 'game_1',
      type: 'assist',
      playerId: 'player_2',
      teamId: 'team_1',
      minute: 23,
      description: 'Perfect through ball',
      createdAt: new Date()
    }
  ];

  // Mock lineups
  private lineups: Lineup[] = [
    {
      id: 'lineup_1',
      gameId: 'game_1',
      teamId: 'team_1',
      formation: this.formations[1], // 4-3-3
      starters: {
        'GK': 'player_3',
        'LB': 'player_1',
        'CB1': 'player_2',
        'CB2': 'player_3',
        'RB': 'player_1',
        'CDM': 'player_2',
        'CM1': 'player_3',
        'CM2': 'player_1',
        'LW': 'player_2',
        'ST': 'player_3',
        'RW': 'player_1'
      },
      substitutes: ['player_1', 'player_2', 'player_3'],
      captainId: 'player_2',
      createdBy: 'coach_1',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Mock game stats
  private gameStats: { [gameId: string]: GameStats } = {
    'game_1': {
      gameId: 'game_1',
      teamId: 'team_1',
      score: { home: 2, away: 1 },
      possession: 58,
      shots: { total: 12, onTarget: 6 },
      passes: { total: 445, completed: 378, accuracy: 85 },
      fouls: 8,
      yellowCards: 1,
      redCards: 0,
      corners: 5,
      offside: 2,
      updatedAt: new Date()
    }
  };

  /**
   * Get all formations
   */
  async getFormations(): Promise<Formation[]> {
    try {
      logger.info(`Retrieved ${this.formations.length} formations`);
      return this.formations;
    } catch (error) {
      logger.error('Error getting formations:', error);
      throw error;
    }
  }

  /**
   * Get formation by ID
   */
  async getFormationById(id: string): Promise<Formation | null> {
    try {
      const formation = this.formations.find(f => f.id === id);
      if (formation) {
        logger.info(`Retrieved formation: ${formation.name}`);
      }
      return formation || null;
    } catch (error) {
      logger.error('Error getting formation by ID:', error);
      throw error;
    }
  }

  /**
   * Get tactical board for team
   */
  async getTacticalBoard(teamId: string): Promise<TacticalBoard | null> {
    try {
      const board = this.tacticalBoards.find(b => b.teamId === teamId && b.isActive);
      if (board) {
        logger.info(`Retrieved tactical board for team: ${teamId}`);
      }
      return board || null;
    } catch (error) {
      logger.error('Error getting tactical board:', error);
      throw error;
    }
  }

  /**
   * Create or update tactical board
   */
  async saveTacticalBoard(boardData: Omit<TacticalBoard, 'id' | 'createdAt' | 'updatedAt'>): Promise<TacticalBoard> {
    try {
      const existingIndex = this.tacticalBoards.findIndex(b => b.teamId === boardData.teamId);

      if (existingIndex >= 0) {
        // Update existing board
        this.tacticalBoards[existingIndex] = {
          ...this.tacticalBoards[existingIndex],
          ...boardData,
          updatedAt: new Date()
        };
        logger.info(`Updated tactical board for team: ${boardData.teamId}`);
        return this.tacticalBoards[existingIndex];
      } else {
        // Create new board
        const newBoard: TacticalBoard = {
          ...boardData,
          id: `board_${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        this.tacticalBoards.push(newBoard);
        logger.info(`Created tactical board for team: ${boardData.teamId}`);
        return newBoard;
      }
    } catch (error) {
      logger.error('Error saving tactical board:', error);
      throw error;
    }
  }

  /**
   * Get lineup for game
   */
  async getLineup(gameId: string): Promise<Lineup | null> {
    try {
      const lineup = this.lineups.find(l => l.gameId === gameId);
      if (lineup) {
        logger.info(`Retrieved lineup for game: ${gameId}`);
      }
      return lineup || null;
    } catch (error) {
      logger.error('Error getting lineup:', error);
      throw error;
    }
  }

  /**
   * Create or update lineup
   */
  async saveLineup(lineupData: Omit<Lineup, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lineup> {
    try {
      const existingIndex = this.lineups.findIndex(l => l.gameId === lineupData.gameId);

      if (existingIndex >= 0) {
        // Update existing lineup
        this.lineups[existingIndex] = {
          ...this.lineups[existingIndex],
          ...lineupData,
          updatedAt: new Date()
        };
        logger.info(`Updated lineup for game: ${lineupData.gameId}`);
        return this.lineups[existingIndex];
      } else {
        // Create new lineup
        const newLineup: Lineup = {
          ...lineupData,
          id: `lineup_${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        this.lineups.push(newLineup);
        logger.info(`Created lineup for game: ${lineupData.gameId}`);
        return newLineup;
      }
    } catch (error) {
      logger.error('Error saving lineup:', error);
      throw error;
    }
  }

  /**
   * Record game event
   */
  async recordGameEvent(eventData: Omit<GameEvent, 'id' | 'createdAt'>): Promise<GameEvent> {
    try {
      const newEvent: GameEvent = {
        ...eventData,
        id: `event_${Date.now()}`,
        createdAt: new Date()
      };

      this.gameEvents.push(newEvent);

      // Update game stats based on event type
      await this.updateGameStats(eventData.gameId, eventData.type, eventData.teamId);

      logger.info(`Recorded game event: ${eventData.type} for game: ${eventData.gameId}`);
      return newEvent;
    } catch (error) {
      logger.error('Error recording game event:', error);
      throw error;
    }
  }

  /**
   * Get game events
   */
  async getGameEvents(gameId: string): Promise<GameEvent[]> {
    try {
      const events = this.gameEvents
        .filter(e => e.gameId === gameId)
        .sort((a, b) => a.minute - b.minute);

      logger.info(`Retrieved ${events.length} events for game: ${gameId}`);
      return events;
    } catch (error) {
      logger.error('Error getting game events:', error);
      throw error;
    }
  }

  /**
   * Get game statistics
   */
  async getGameStats(gameId: string): Promise<GameStats | null> {
    try {
      const stats = this.gameStats[gameId];
      if (stats) {
        logger.info(`Retrieved stats for game: ${gameId}`);
      }
      return stats || null;
    } catch (error) {
      logger.error('Error getting game stats:', error);
      throw error;
    }
  }

  /**
   * Update game statistics
   */
  private async updateGameStats(gameId: string, eventType: string, teamId: string): Promise<void> {
    try {
      const currentStats = this.gameStats[gameId] || {
        gameId,
        teamId,
        score: { home: 0, away: 0 },
        possession: 50,
        shots: { total: 0, onTarget: 0 },
        passes: { total: 0, completed: 0, accuracy: 0 },
        fouls: 0,
        yellowCards: 0,
        redCards: 0,
        corners: 0,
        offside: 0,
        updatedAt: new Date()
      };

      // Update stats based on event type
      switch (eventType) {
        case 'goal':
          if (teamId === 'team_1') {
            currentStats.score.home += 1;
          } else {
            currentStats.score.away += 1;
          }
          currentStats.shots.onTarget += 1;
          break;
        case 'yellow_card':
          currentStats.yellowCards += 1;
          currentStats.fouls += 1;
          break;
        case 'red_card':
          currentStats.redCards += 1;
          currentStats.fouls += 1;
          break;
      }

      // Simulate some stat updates
      currentStats.passes.total += Math.floor(Math.random() * 10) + 5;
      currentStats.passes.completed = Math.floor(currentStats.passes.total * 0.85);
      currentStats.passes.accuracy = Math.floor((currentStats.passes.completed / currentStats.passes.total) * 100);

      this.gameStats[gameId] = currentStats;
    } catch (error) {
      logger.error('Error updating game stats:', error);
      throw error;
    }
  }

  /**
   * Make substitution
   */
  async makeSubstitution(
    gameId: string,
    playerOutId: string,
    playerInId: string,
    position: string,
    minute: number
  ): Promise<GameEvent> {
    try {
      const substitutionEvent = await this.recordGameEvent({
        gameId,
        type: 'substitution',
        playerOutId,
        playerInId,
        teamId: 'team_1', // In a real app, determine team from player
        minute,
        description: `Substitution: ${playerOutId} → ${playerInId} at ${position}`
      });

      // Update lineup
      const lineup = this.lineups.find(l => l.gameId === gameId);
      if (lineup) {
        // Remove player from starters
        Object.keys(lineup.starters).forEach(pos => {
          if (lineup.starters[pos] === playerOutId) {
            lineup.starters[pos] = playerInId;
          }
        });

        // Move substituted player to substitutes played
        lineup.substitutes = lineup.substitutes.filter(id => id !== playerInId);
      }

      logger.info(`Substitution made in game: ${gameId} - ${playerOutId} → ${playerInId}`);
      return substitutionEvent;
    } catch (error) {
      logger.error('Error making substitution:', error);
      throw error;
    }
  }

  /**
   * Get formations by style
   */
  async getFormationsByStyle(style: 'attacking' | 'balanced' | 'defensive'): Promise<Formation[]> {
    try {
      const formations = this.formations.filter(f => f.style === style);
      logger.info(`Retrieved ${formations.length} formations for style: ${style}`);
      return formations;
    } catch (error) {
      logger.error('Error getting formations by style:', error);
      throw error;
    }
  }

  /**
   * Get game summary for display
   */
  async getGameSummary(gameId: string): Promise<{
    gameId: string;
    lineup: Lineup | null;
    events: GameEvent[];
    stats: GameStats | null;
    tacticalBoard: TacticalBoard | null;
  }> {
    try {
      const [lineup, events, stats, tacticalBoard] = await Promise.all([
        this.getLineup(gameId),
        this.getGameEvents(gameId),
        this.getGameStats(gameId),
        this.getTacticalBoard('team_1') // In a real app, get team from game
      ]);

      const summary = {
        gameId,
        lineup,
        events,
        stats,
        tacticalBoard
      };

      logger.info(`Generated game summary for game: ${gameId}`);
      return summary;
    } catch (error) {
      logger.error('Error getting game summary:', error);
      throw error;
    }
  }
}