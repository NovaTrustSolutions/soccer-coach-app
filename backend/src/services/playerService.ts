import { logger } from '../utils/logger';

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth?: Date;
  position?: string;
  jerseyNumber?: number;
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  teamId?: string;
  parentId?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlayerStats {
  playerId: string;
  totalGames: number;
  totalGoals: number;
  totalAssists: number;
  totalMinutesPlayed: number;
  averageRating: number;
  attendanceRate: number;
  currentSkillLevel: string;
  skillProgress: {
    category: string;
    level: number;
    lastAssessed: Date;
  }[];
  achievements: {
    badgeId: string;
    badgeName: string;
    earnedDate: Date;
  }[];
  recentPerformance: {
    gameId: string;
    date: Date;
    goals: number;
    assists: number;
    rating: number;
  }[];
}

export interface PlayerFilter {
  teamId?: string;
  skillLevel?: string;
  position?: string;
  isActive?: boolean;
  search?: string;
}

export class PlayerService {
  // Mock players data - in a real app, this would come from the database
  private players: Player[] = [
    {
      id: 'player_1',
      firstName: 'Emma',
      lastName: 'Johnson',
      email: 'emma.johnson@email.com',
      dateOfBirth: new Date('2012-05-15'),
      position: 'Forward',
      jerseyNumber: 10,
      skillLevel: 'intermediate',
      teamId: 'team_1',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'player_2',
      firstName: 'Sophia',
      lastName: 'Williams',
      email: 'sophia.williams@email.com',
      dateOfBirth: new Date('2011-08-22'),
      position: 'Midfielder',
      jerseyNumber: 8,
      skillLevel: 'advanced',
      teamId: 'team_1',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'player_3',
      firstName: 'Olivia',
      lastName: 'Brown',
      email: 'olivia.brown@email.com',
      dateOfBirth: new Date('2013-02-10'),
      position: 'Defender',
      jerseyNumber: 4,
      skillLevel: 'beginner',
      teamId: 'team_1',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Mock stats data
  private playerStats: { [playerId: string]: PlayerStats } = {
    player_1: {
      playerId: 'player_1',
      totalGames: 12,
      totalGoals: 8,
      totalAssists: 5,
      totalMinutesPlayed: 720,
      averageRating: 7.8,
      attendanceRate: 0.92,
      currentSkillLevel: 'intermediate',
      skillProgress: [
        { category: 'shooting', level: 3, lastAssessed: new Date() },
        { category: 'passing', level: 4, lastAssessed: new Date() },
        { category: 'dribbling', level: 3, lastAssessed: new Date() }
      ],
      achievements: [
        { badgeId: 'badge_1', badgeName: 'First Goal', earnedDate: new Date() },
        { badgeId: 'badge_2', badgeName: 'Team Player', earnedDate: new Date() }
      ],
      recentPerformance: [
        { gameId: 'game_1', date: new Date(), goals: 2, assists: 1, rating: 8.5 },
        { gameId: 'game_2', date: new Date(), goals: 1, assists: 0, rating: 7.2 }
      ]
    },
    player_2: {
      playerId: 'player_2',
      totalGames: 15,
      totalGoals: 12,
      totalAssists: 8,
      totalMinutesPlayed: 900,
      averageRating: 8.9,
      attendanceRate: 0.95,
      currentSkillLevel: 'advanced',
      skillProgress: [
        { category: 'passing', level: 5, lastAssessed: new Date() },
        { category: 'ball_control', level: 5, lastAssessed: new Date() },
        { category: 'vision', level: 4, lastAssessed: new Date() }
      ],
      achievements: [
        { badgeId: 'badge_3', badgeName: 'Playmaker', earnedDate: new Date() },
        { badgeId: 'badge_4', badgeName: 'Leadership', earnedDate: new Date() }
      ],
      recentPerformance: [
        { gameId: 'game_1', date: new Date(), goals: 1, assists: 3, rating: 9.2 },
        { gameId: 'game_2', date: new Date(), goals: 2, assists: 1, rating: 8.8 }
      ]
    },
    player_3: {
      playerId: 'player_3',
      totalGames: 8,
      totalGoals: 1,
      totalAssists: 2,
      totalMinutesPlayed: 480,
      averageRating: 6.5,
      attendanceRate: 0.88,
      currentSkillLevel: 'beginner',
      skillProgress: [
        { category: 'positioning', level: 2, lastAssessed: new Date() },
        { category: 'tackling', level: 2, lastAssessed: new Date() },
        { category: 'passing', level: 2, lastAssessed: new Date() }
      ],
      achievements: [
        { badgeId: 'badge_5', badgeName: 'First Game', earnedDate: new Date() }
      ],
      recentPerformance: [
        { gameId: 'game_1', date: new Date(), goals: 0, assists: 1, rating: 6.8 },
        { gameId: 'game_2', date: new Date(), goals: 0, assists: 0, rating: 6.2 }
      ]
    }
  };

  /**
   * Get all players with optional filtering
   */
  async getPlayers(filter?: PlayerFilter): Promise<Player[]> {
    try {
      let filteredPlayers = [...this.players];

      if (filter) {
        if (filter.teamId) {
          filteredPlayers = filteredPlayers.filter(p => p.teamId === filter.teamId);
        }

        if (filter.skillLevel) {
          filteredPlayers = filteredPlayers.filter(p => p.skillLevel === filter.skillLevel);
        }

        if (filter.position) {
          filteredPlayers = filteredPlayers.filter(p => p.position === filter.position);
        }

        if (filter.isActive !== undefined) {
          filteredPlayers = filteredPlayers.filter(p => p.isActive === filter.isActive);
        }

        if (filter.search) {
          const searchTerm = filter.search.toLowerCase();
          filteredPlayers = filteredPlayers.filter(p =>
            p.firstName.toLowerCase().includes(searchTerm) ||
            p.lastName.toLowerCase().includes(searchTerm) ||
            p.email.toLowerCase().includes(searchTerm) ||
            p.position?.toLowerCase().includes(searchTerm)
          );
        }
      }

      logger.info(`Retrieved ${filteredPlayers.length} players`);
      return filteredPlayers;
    } catch (error) {
      logger.error('Error getting players:', error);
      throw error;
    }
  }

  /**
   * Get player by ID
   */
  async getPlayerById(id: string): Promise<Player | null> {
    try {
      const player = this.players.find(p => p.id === id);
      if (player) {
        logger.info(`Retrieved player: ${player.firstName} ${player.lastName}`);
      }
      return player || null;
    } catch (error) {
      logger.error('Error getting player by ID:', error);
      throw error;
    }
  }

  /**
   * Get player statistics
   */
  async getPlayerStats(playerId: string): Promise<PlayerStats | null> {
    try {
      const stats = this.playerStats[playerId];
      if (stats) {
        logger.info(`Retrieved stats for player: ${playerId}`);
      }
      return stats || null;
    } catch (error) {
      logger.error('Error getting player stats:', error);
      throw error;
    }
  }

  /**
   * Get players by team
   */
  async getPlayersByTeam(teamId: string): Promise<Player[]> {
    try {
      const players = this.players.filter(p => p.teamId === teamId && p.isActive);
      logger.info(`Retrieved ${players.length} players for team: ${teamId}`);
      return players;
    } catch (error) {
      logger.error('Error getting players by team:', error);
      throw error;
    }
  }

  /**
   * Get players by skill level
   */
  async getPlayersBySkillLevel(skillLevel: 'beginner' | 'intermediate' | 'advanced'): Promise<Player[]> {
    try {
      const players = this.players.filter(p => p.skillLevel === skillLevel && p.isActive);
      logger.info(`Retrieved ${players.length} players for skill level: ${skillLevel}`);
      return players;
    } catch (error) {
      logger.error('Error getting players by skill level:', error);
      throw error;
    }
  }

  /**
   * Update player stats after a game
   */
  async updatePlayerStats(
    playerId: string,
    gameStats: {
      goals: number;
      assists: number;
      minutesPlayed: number;
      rating: number;
    }
  ): Promise<PlayerStats | null> {
    try {
      const currentStats = this.playerStats[playerId];
      if (!currentStats) {
        return null;
      }

      // Update stats
      currentStats.totalGoals += gameStats.goals;
      currentStats.totalAssists += gameStats.assists;
      currentStats.totalMinutesPlayed += gameStats.minutesPlayed;
      currentStats.totalGames += 1;

      // Recalculate average rating
      const totalRatingPoints = currentStats.averageRating * (currentStats.totalGames - 1) + gameStats.rating;
      currentStats.averageRating = totalRatingPoints / currentStats.totalGames;

      // Add to recent performance
      currentStats.recentPerformance.unshift({
        gameId: `game_${Date.now()}`,
        date: new Date(),
        goals: gameStats.goals,
        assists: gameStats.assists,
        rating: gameStats.rating
      });

      // Keep only last 10 games
      currentStats.recentPerformance = currentStats.recentPerformance.slice(0, 10);

      logger.info(`Updated stats for player: ${playerId}`);
      return currentStats;
    } catch (error) {
      logger.error('Error updating player stats:', error);
      throw error;
    }
  }

  /**
   * Update player skill progress
   */
  async updatePlayerSkillProgress(
    playerId: string,
    skillCategory: string,
    newLevel: number,
    notes?: string
  ): Promise<PlayerStats | null> {
    try {
      const stats = this.playerStats[playerId];
      if (!stats) {
        return null;
      }

      // Update or add skill progress
      const existingSkillIndex = stats.skillProgress.findIndex(s => s.category === skillCategory);
      if (existingSkillIndex >= 0) {
        stats.skillProgress[existingSkillIndex].level = newLevel;
        stats.skillProgress[existingSkillIndex].lastAssessed = new Date();
      } else {
        stats.skillProgress.push({
          category: skillCategory,
          level: newLevel,
          lastAssessed: new Date()
        });
      }

      // Check if player should level up overall
      const avgSkillLevel = stats.skillProgress.reduce((sum, skill) => sum + skill.level, 0) / stats.skillProgress.length;

      if (avgSkillLevel >= 4.5 && stats.currentSkillLevel === 'intermediate') {
        stats.currentSkillLevel = 'advanced';
      } else if (avgSkillLevel >= 2.5 && avgSkillLevel < 4.5 && stats.currentSkillLevel === 'beginner') {
        stats.currentSkillLevel = 'intermediate';
      }

      logger.info(`Updated skill progress for player: ${playerId}, ${skillCategory} -> level ${newLevel}`);
      return stats;
    } catch (error) {
      logger.error('Error updating player skill progress:', error);
      throw error;
    }
  }

  /**
   * Award badge to player
   */
  async awardBadge(playerId: string, badgeId: string, badgeName: string): Promise<PlayerStats | null> {
    try {
      const stats = this.playerStats[playerId];
      if (!stats) {
        return null;
      }

      // Check if player already has this badge
      const existingBadge = stats.achievements.find(a => a.badgeId === badgeId);
      if (existingBadge) {
        return stats; // Already has badge
      }

      // Award new badge
      stats.achievements.push({
        badgeId,
        badgeName,
        earnedDate: new Date()
      });

      logger.info(`Awarded badge ${badgeName} to player: ${playerId}`);
      return stats;
    } catch (error) {
      logger.error('Error awarding badge:', error);
      throw error;
    }
  }

  /**
   * Get team statistics summary
   */
  async getTeamStatsSummary(teamId: string): Promise<{
    totalPlayers: number;
    skillLevelDistribution: { [key: string]: number };
    averageAttendance: number;
    topPerformers: {
      playerId: string;
      name: string;
      averageRating: number;
    }[];
  }> {
    try {
      const teamPlayers = this.players.filter(p => p.teamId === teamId && p.isActive);
      const teamPlayerIds = teamPlayers.map(p => p.id);

      // Calculate skill level distribution
      const skillLevelDistribution: { [key: string]: number } = {};
      teamPlayers.forEach(player => {
        skillLevelDistribution[player.skillLevel] = (skillLevelDistribution[player.skillLevel] || 0) + 1;
      });

      // Calculate average attendance
      const totalAttendance = teamPlayerIds.reduce((sum, playerId) => {
        return sum + (this.playerStats[playerId]?.attendanceRate || 0);
      }, 0);
      const averageAttendance = teamPlayerIds.length > 0 ? totalAttendance / teamPlayerIds.length : 0;

      // Get top performers
      const topPerformers = teamPlayerIds
        .map(playerId => {
          const player = this.players.find(p => p.id === playerId);
          const stats = this.playerStats[playerId];
          return {
            playerId,
            name: `${player?.firstName} ${player?.lastName}`,
            averageRating: stats?.averageRating || 0
          };
        })
        .filter(p => p.averageRating > 0)
        .sort((a, b) => b.averageRating - a.averageRating)
        .slice(0, 5);

      const summary = {
        totalPlayers: teamPlayers.length,
        skillLevelDistribution,
        averageAttendance,
        topPerformers
      };

      logger.info(`Generated team stats summary for team: ${teamId}`);
      return summary;
    } catch (error) {
      logger.error('Error getting team stats summary:', error);
      throw error;
    }
  }

  /**
   * Create a new player
   */
  async createPlayer(playerData: Omit<Player, 'id' | 'createdAt' | 'updatedAt'>): Promise<Player> {
    try {
      const newPlayer: Player = {
        ...playerData,
        id: `player_${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.players.push(newPlayer);

      // Initialize player stats
      this.playerStats[newPlayer.id] = {
        playerId: newPlayer.id,
        totalGames: 0,
        totalGoals: 0,
        totalAssists: 0,
        totalMinutesPlayed: 0,
        averageRating: 0,
        attendanceRate: 1.0,
        currentSkillLevel: newPlayer.skillLevel,
        skillProgress: [],
        achievements: [],
        recentPerformance: []
      };

      logger.info(`Created new player: ${newPlayer.firstName} ${newPlayer.lastName}`);
      return newPlayer;
    } catch (error) {
      logger.error('Error creating player:', error);
      throw error;
    }
  }
}