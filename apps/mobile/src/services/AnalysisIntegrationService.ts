import axios from 'axios';
import { VideoAnalysisResult, AnalysisType } from './VideoAnalysisService';
import { AnalysisSession } from './AnalysisWorkflowService';

export interface PlayerProgress {
  playerId: string;
  analysisHistory: AnalysisHistoryEntry[];
  skillProgression: SkillProgression;
  achievements: Achievement[];
  currentLevel: number;
  totalXP: number;
}

export interface AnalysisHistoryEntry {
  id: string;
  sessionId: string;
  analysisType: AnalysisType;
  timestamp: number;
  result: VideoAnalysisResult;
  drillId?: string;
  improvementAreas: string[];
  xpEarned: number;
  badgesEarned: string[];
}

export interface SkillProgression {
  shooting: SkillLevel;
  dribbling: SkillLevel;
  passing: SkillLevel;
  defensive: SkillLevel;
  goalkeeping: SkillLevel;
}

export interface SkillLevel {
  current: number; // 0-100
  trend: 'improving' | 'stable' | 'declining';
  lastUpdated: number;
  sessionsCount: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  badgeId: string;
  earnedAt: number;
  category: 'technique' | 'consistency' | 'improvement' | 'milestone';
}

export interface XPReward {
  baseXP: number;
  bonusXP: number;
  totalXP: number;
  breakdown: {
    techniqueScore: number;
    improvementBonus: number;
    consistencyBonus: number;
    drillCompletionBonus: number;
  };
}

export class AnalysisIntegrationService {
  private baseURL = 'http://localhost:3001/api'; // Backend API URL

  // Save analysis result to player progress
  async saveAnalysisResult(
    playerId: string,
    session: AnalysisSession,
    result: VideoAnalysisResult
  ): Promise<PlayerProgress> {
    try {
      const response = await axios.post(`${this.baseURL}/progress/analysis`, {
        playerId,
        sessionId: session.id,
        analysisType: session.analysisType,
        result,
        drillId: session.drillId,
        timestamp: Date.now(),
      });

      return response.data;
    } catch (error) {
      console.error('Failed to save analysis result:', error);
      throw new Error('Failed to save analysis to progress');
    }
  }

  // Update player statistics based on analysis
  async updatePlayerStats(
    playerId: string,
    analysisType: AnalysisType,
    result: VideoAnalysisResult
  ): Promise<void> {
    try {
      await axios.post(`${this.baseURL}/players/${playerId}/stats`, {
        analysisType,
        metrics: result.techniqueMetrics,
        performanceScore: result.performanceScore,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('Failed to update player stats:', error);
      throw new Error('Failed to update player statistics');
    }
  }

  // Calculate and award XP for analysis
  async awardXP(
    playerId: string,
    result: VideoAnalysisResult,
    session: AnalysisSession
  ): Promise<XPReward> {
    try {
      const response = await axios.post(`${this.baseURL}/progress/xp`, {
        playerId,
        analysisType: session.analysisType,
        performanceScore: result.performanceScore,
        techniqueMetrics: result.techniqueMetrics,
        sessionId: session.id,
      });

      return response.data;
    } catch (error) {
      console.error('Failed to award XP:', error);
      // Return calculated XP even if API fails
      return this.calculateXPReward(result, session);
    }
  }

  // Check and award badges for achievements
  async checkAndAwardBadges(
    playerId: string,
    result: VideoAnalysisResult,
    session: AnalysisSession
  ): Promise<Achievement[]> {
    try {
      const response = await axios.post(`${this.baseURL}/progress/badges/check`, {
        playerId,
        analysisType: session.analysisType,
        performanceScore: result.performanceScore,
        techniqueMetrics: result.techniqueMetrics,
      });

      return response.data;
    } catch (error) {
      console.error('Failed to check badges:', error);
      // Return empty array if API fails
      return [];
    }
  }

  // Get player progress history
  async getPlayerProgress(playerId: string): Promise<PlayerProgress> {
    try {
      const response = await axios.get(`${this.baseURL}/progress/${playerId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get player progress:', error);
      throw new Error('Failed to load player progress');
    }
  }

  // Get analysis history for a player
  async getAnalysisHistory(playerId: string): Promise<AnalysisHistoryEntry[]> {
    try {
      const response = await axios.get(`${this.baseURL}/progress/${playerId}/analysis-history`);
      return response.data;
    } catch (error) {
      console.error('Failed to get analysis history:', error);
      return [];
    }
  }

  // Calculate skill progression trends
  calculateSkillProgression(history: AnalysisHistoryEntry[]): SkillProgression {
    const skillData = {
      shooting: [] as number[],
      dribbling: [] as number[],
      passing: [] as number[],
      defensive: [] as number[],
      goalkeeping: [] as number[],
    };

    // Group results by analysis type
    history.forEach(entry => {
      if (entry.result.performanceScore > 0) {
        skillData[entry.analysisType].push(entry.result.performanceScore * 100);
      }
    });

    // Calculate skill levels and trends
    const progression: SkillProgression = {} as SkillProgression;

    Object.keys(skillData).forEach(skill => {
      const scores = skillData[skill as keyof typeof skillData];
      if (scores.length === 0) {
        progression[skill as keyof SkillProgression] = {
          current: 0,
          trend: 'stable',
          lastUpdated: Date.now(),
          sessionsCount: 0,
        };
      } else {
        const recentScores = scores.slice(-5); // Last 5 sessions
        const avgScore = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;

        // Calculate trend
        let trend: 'improving' | 'stable' | 'declining' = 'stable';
        if (scores.length >= 3) {
          const olderScores = scores.slice(0, -2);
          const olderAvg = olderScores.reduce((a, b) => a + b, 0) / olderScores.length;
          const diff = avgScore - olderAvg;

          if (diff > 5) trend = 'improving';
          else if (diff < -5) trend = 'declining';
        }

        progression[skill as keyof SkillProgression] = {
          current: Math.round(avgScore),
          trend,
          lastUpdated: Date.now(),
          sessionsCount: scores.length,
        };
      }
    });

    return progression;
  }

  // Calculate XP reward for analysis
  private calculateXPReward(result: VideoAnalysisResult, session: AnalysisSession): XPReward {
    const baseXP = Math.round(result.performanceScore * 100); // 0-100 XP based on score

    let bonusXP = 0;
    const breakdown = {
      techniqueScore: baseXP,
      improvementBonus: 0,
      consistencyBonus: 0,
      drillCompletionBonus: 0,
    };

    // Improvement bonus (if this is better than previous attempts)
    if (result.performanceScore > 0.8) {
      bonusXP += 20;
      breakdown.improvementBonus = 20;
    }

    // Consistency bonus (based on technique metrics consistency)
    const metrics = Object.values(result.techniqueMetrics);
    const avgMetric = metrics.reduce((a, b) => a + b, 0) / metrics.length;
    const variance = metrics.reduce((acc, metric) => acc + Math.pow(metric - avgMetric, 2), 0) / metrics.length;
    const consistencyScore = Math.max(0, 1 - variance);

    if (consistencyScore > 0.8) {
      bonusXP += 15;
      breakdown.consistencyBonus = 15;
    }

    // Drill completion bonus
    if (session.drillId) {
      bonusXP += 10;
      breakdown.drillCompletionBonus = 10;
    }

    return {
      baseXP,
      bonusXP,
      totalXP: baseXP + bonusXP,
      breakdown,
    };
  }

  // Generate improvement suggestions based on analysis history
  generateImprovementSuggestions(
    currentResult: VideoAnalysisResult,
    history: AnalysisHistoryEntry[]
  ): string[] {
    const suggestions: string[] = [];

    // Get previous results for the same analysis type
    const previousResults = history
      .filter(entry => entry.analysisType === currentResult.analysisType)
      .sort((a, b) => b.timestamp - a.timestamp);

    if (previousResults.length === 0) {
      return ['Great start! Continue practicing to track your improvement.'];
    }

    const latestPrevious = previousResults[0];
    const improvement = currentResult.performanceScore - (latestPrevious.result.performanceScore || 0);

    // Overall improvement
    if (improvement > 0.1) {
      suggestions.push(`Excellent improvement! +${Math.round(improvement * 100)}% from your last session.`);
    } else if (improvement < -0.1) {
      suggestions.push('Focus on maintaining consistency in your technique.');
    }

    // Specific metric improvements
    const currentMetrics = currentResult.techniqueMetrics;
    const previousMetrics = latestPrevious.result.techniqueMetrics;

    Object.keys(currentMetrics).forEach(metric => {
      const current = currentMetrics[metric as keyof typeof currentMetrics];
      const previous = previousMetrics[metric as keyof typeof previousMetrics];

      if (current > previous + 0.1) {
        suggestions.push(`Great improvement in ${metric}! Keep up the good work.`);
      } else if (current < previous - 0.1) {
        suggestions.push(`Focus on improving your ${metric} technique.`);
      }
    });

    // Consistency analysis
    if (previousResults.length >= 3) {
      const recentScores = previousResults.slice(0, 3).map(p => p.result.performanceScore);
      const variance = this.calculateVariance(recentScores);

      if (variance < 0.02) {
        suggestions.push('Your technique is very consistent! This is a sign of mastery.');
      } else if (variance > 0.08) {
        suggestions.push('Work on consistency in your technique across sessions.');
      }
    }

    return suggestions.length > 0 ? suggestions : ['Solid performance! Keep practicing regularly.'];
  }

  private calculateVariance(numbers: number[]): number {
    const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
    const squaredDiffs = numbers.map(n => Math.pow(n - mean, 2));
    return squaredDiffs.reduce((a, b) => a + b, 0) / numbers.length;
  }

  // Sync analysis data with backend
  async syncAnalysisData(playerId: string): Promise<void> {
    try {
      await axios.post(`${this.baseURL}/progress/sync`, {
        playerId,
        lastSync: Date.now(),
      });
    } catch (error) {
      console.error('Failed to sync analysis data:', error);
      // Don't throw error for sync failures
    }
  }

  // Get leaderboard data for analysis types
  async getLeaderboard(analysisType: AnalysisType, timeframe: 'week' | 'month' | 'all'): Promise<any[]> {
    try {
      const response = await axios.get(`${this.baseURL}/leaderboard/analysis`, {
        params: {
          type: analysisType,
          timeframe,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Failed to get leaderboard:', error);
      return [];
    }
  }
}

export const analysisIntegrationService = new AnalysisIntegrationService();