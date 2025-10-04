import { apiService } from './ApiService';
import { progressService } from './ProgressService';
import { playerService } from './PlayerService';
import { VideoAnalysisResult, AnalysisType } from './VideoAnalysisService';
import { AnalysisSession } from './AnalysisWorkflowService';

export interface AIAnalysisProgressData {
  playerId: string;
  sessionId: string;
  analysisType: AnalysisType;
  result: VideoAnalysisResult;
  drillId?: string;
  xpEarned: number;
  skillImprovements: {
    skill: string;
    improvement: number;
    previousScore: number;
    newScore: number;
  }[];
  recommendations: string[];
  badgesEarned: string[];
  achievementsUnlocked: string[];
}

export interface SkillProgressionData {
  playerId: string;
  skillType: 'shooting' | 'passing' | 'dribbling' | 'defending' | 'goalkeeping';
  currentScore: number;
  previousScore: number;
  improvement: number;
  trend: 'improving' | 'stable' | 'declining';
  sessionsCount: number;
  lastUpdated: string;
}

export interface AIInsights {
  playerId: string;
  overallProgress: {
    score: number;
    trend: 'improving' | 'stable' | 'declining';
    strengths: string[];
    weaknesses: string[];
  };
  skillBreakdown: SkillProgressionData[];
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    category: 'technique' | 'consistency' | 'practice' | 'conditioning';
    suggestion: string;
    drills?: string[];
  }[];
  nextMilestones: {
    skill: string;
    targetScore: number;
    estimatedSessions: number;
  }[];
}

export class AIAnalysisIntegrationService {
  async saveAIAnalysisResult(
    playerId: string,
    session: AnalysisSession,
    result: VideoAnalysisResult
  ): Promise<AIAnalysisProgressData> {
    try {
      // Calculate XP earned based on performance
      const xpEarned = this.calculateXPEarned(result, session);

      // Analyze skill improvements
      const skillImprovements = await this.analyzeSkillImprovements(playerId, result, session);

      // Generate AI recommendations
      const recommendations = this.generateRecommendations(result, skillImprovements);

      // Check for badges and achievements
      const badgesEarned = await this.checkBadgeEligibility(playerId, result, session);
      const achievementsUnlocked = await this.checkAchievementEligibility(playerId, result, session);

      // Create progress data
      const progressData: AIAnalysisProgressData = {
        playerId,
        sessionId: session.id,
        analysisType: session.analysisType,
        result,
        drillId: session.drillId,
        xpEarned,
        skillImprovements,
        recommendations,
        badgesEarned,
        achievementsUnlocked,
      };

      // Save to backend
      const response = await apiService.post('/ai-analysis/progress', progressData);

      if (response.success && response.data) {
        // Update player level and XP
        await this.updatePlayerProgress(playerId, xpEarned, skillImprovements);

        // Award badges and achievements
        await this.awardBadgesAndAchievements(playerId, badgesEarned, achievementsUnlocked);

        return response.data;
      } else {
        throw new Error(response.message || 'Failed to save AI analysis progress');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getPlayerAIInsights(playerId: string): Promise<AIInsights> {
    try {
      const response = await apiService.get<{ insights: AIInsights }>(`/ai-analysis/${playerId}/insights`);

      if (response.success && response.data) {
        return response.data.insights;
      } else {
        throw new Error(response.message || 'Failed to load AI insights');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getSkillProgression(playerId: string, skillType?: string): Promise<SkillProgressionData[]> {
    try {
      const params = skillType ? `?skillType=${skillType}` : '';
      const response = await apiService.get<{ progression: SkillProgressionData[] }>(
        `/ai-analysis/${playerId}/skill-progression${params}`
      );

      if (response.success && response.data) {
        return response.data.progression;
      } else {
        throw new Error(response.message || 'Failed to load skill progression');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async syncAIAnalysisWithProgress(playerId: string): Promise<void> {
    try {
      const response = await apiService.post(`/ai-analysis/${playerId}/sync-progress`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to sync AI analysis with progress');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getRecommendedDrillsForPlayer(playerId: string): Promise<{
    drills: string[];
    reasoning: string[];
    expectedImprovements: {
      skill: string;
      improvement: number;
      timeframe: string;
    }[];
  }> {
    try {
      const response = await apiService.get<{
        recommendations: any;
      }>(`/ai-analysis/${playerId}/recommended-drills`);

      if (response.success && response.data) {
        return response.data.recommendations;
      } else {
        throw new Error(response.message || 'Failed to load drill recommendations');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updatePlayerSkillAssessment(
    playerId: string,
    skillAssessments: Partial<Record<AnalysisType, number>>
  ): Promise<void> {
    try {
      const response = await apiService.put(`/ai-analysis/${playerId}/skill-assessment`, {
        skillAssessments,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to update skill assessment');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  // Private helper methods
  private calculateXPEarned(result: VideoAnalysisResult, session: AnalysisSession): number {
    const baseXP = Math.round(result.performanceScore * 100);

    let bonusXP = 0;

    // Improvement bonus
    if (result.performanceScore > 0.8) {
      bonusXP += 20;
    }

    // Consistency bonus
    const metrics = Object.values(result.techniqueMetrics);
    const avgMetric = metrics.reduce((a, b) => a + b, 0) / metrics.length;
    const variance = metrics.reduce((acc, metric) => acc + Math.pow(metric - avgMetric, 2), 0) / metrics.length;
    const consistencyScore = Math.max(0, 1 - variance);

    if (consistencyScore > 0.8) {
      bonusXP += 15;
    }

    // Drill completion bonus
    if (session.drillId) {
      bonusXP += 10;
    }

    return baseXP + bonusXP;
  }

  private async analyzeSkillImprovements(
    playerId: string,
    result: VideoAnalysisResult,
    session: AnalysisSession
  ): Promise<AIAnalysisProgressData['skillImprovements']> {
    try {
      // Get previous analysis results for comparison
      const previousResults = await this.getPreviousAnalysisResults(playerId, session.analysisType);

      const improvements: AIAnalysisProgressData['skillImprovements'] = [];

      Object.entries(result.techniqueMetrics).forEach(([skill, score]) => {
        const previousScore = previousResults[skill] || 0;
        const improvement = score - previousScore;

        improvements.push({
          skill,
          improvement,
          previousScore,
          newScore: score,
        });
      });

      return improvements;
    } catch (error) {
      console.error('Failed to analyze skill improvements:', error);
      return [];
    }
  }

  private async getPreviousAnalysisResults(
    playerId: string,
    analysisType: AnalysisType
  ): Promise<Record<string, number>> {
    try {
      const response = await apiService.get<{ previousResults: any }>(
        `/ai-analysis/${playerId}/previous-results?type=${analysisType}`
      );

      return response.data?.previousResults || {};
    } catch (error) {
      return {};
    }
  }

  private generateRecommendations(
    result: VideoAnalysisResult,
    skillImprovements: AIAnalysisProgressData['skillImprovements']
  ): string[] {
    const recommendations: string[] = [];

    // Overall performance recommendations
    if (result.performanceScore < 0.6) {
      recommendations.push('Focus on basic technique fundamentals before advancing to complex movements.');
    }

    // Specific skill recommendations
    skillImprovements.forEach(improvement => {
      if (improvement.improvement < 0) {
        recommendations.push(`${improvement.skill} technique needs attention. Consider reviewing form and practicing slowly.`);
      } else if (improvement.improvement > 0.2) {
        recommendations.push(`Great improvement in ${improvement.skill}! Keep practicing to maintain this progress.`);
      }
    });

    // Consistency recommendations
    const metrics = Object.values(result.techniqueMetrics);
    const avgMetric = metrics.reduce((a, b) => a + b, 0) / metrics.length;
    const variance = metrics.reduce((acc, metric) => acc + Math.pow(metric - avgMetric, 2), 0) / metrics.length;

    if (variance > 0.1) {
      recommendations.push('Work on consistency across all technique metrics for better overall performance.');
    }

    return recommendations;
  }

  private async checkBadgeEligibility(
    playerId: string,
    result: VideoAnalysisResult,
    session: AnalysisSession
  ): Promise<string[]> {
    try {
      const response = await apiService.post<{ badges: string[] }>(`/ai-analysis/${playerId}/check-badges`, {
        result,
        session,
      });

      return response.data?.badges || [];
    } catch (error) {
      return [];
    }
  }

  private async checkAchievementEligibility(
    playerId: string,
    result: VideoAnalysisResult,
    session: AnalysisSession
  ): Promise<string[]> {
    try {
      const response = await apiService.post<{ achievements: string[] }>(`/ai-analysis/${playerId}/check-achievements`, {
        result,
        session,
      });

      return response.data?.achievements || [];
    } catch (error) {
      return [];
    }
  }

  private async updatePlayerProgress(
    playerId: string,
    xpEarned: number,
    skillImprovements: AIAnalysisProgressData['skillImprovements']
  ): Promise<void> {
    try {
      // Update player level
      await progressService.updatePlayerLevel(playerId, xpEarned);

      // Update skill assessments
      const skillUpdates: any = {};
      skillImprovements.forEach(improvement => {
        skillUpdates[improvement.skill] = improvement.newScore;
      });

      await playerService.updatePlayerSkillAssessment(playerId, skillUpdates);
    } catch (error) {
      console.error('Failed to update player progress:', error);
    }
  }

  private async awardBadgesAndAchievements(
    playerId: string,
    badgesEarned: string[],
    achievementsUnlocked: string[]
  ): Promise<void> {
    try {
      // Award badges
      for (const badgeId of badgesEarned) {
        await progressService.getPlayerBadges(playerId);
      }

      // Award achievements
      for (const achievementId of achievementsUnlocked) {
        await progressService.getPlayerAchievements(playerId);
      }
    } catch (error) {
      console.error('Failed to award badges and achievements:', error);
    }
  }

  // Utility methods
  calculateOverallProgress(skillScores: Record<string, number>): number {
    const scores = Object.values(skillScores);
    if (scores.length === 0) return 0;

    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  getSkillTrend(currentScore: number, previousScore: number): 'improving' | 'stable' | 'declining' {
    const diff = currentScore - previousScore;

    if (diff > 0.05) return 'improving';
    if (diff < -0.05) return 'declining';
    return 'stable';
  }

  formatSkillScore(score: number): string {
    return `${Math.round(score * 100)}%`;
  }

  getRecommendationPriorityColor(priority: string): string {
    switch (priority) {
      case 'high': return '#EF4444'; // Red
      case 'medium': return '#F59E0B'; // Yellow
      case 'low': return '#3B82F6'; // Blue
      default: return '#6B7280';
    }
  }
}

export const aiAnalysisIntegrationService = new AIAnalysisIntegrationService();