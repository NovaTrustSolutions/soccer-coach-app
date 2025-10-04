import { logger } from '../utils/logger';

export interface SkillAssessment {
  id: string;
  playerId: string;
  assessedBy: string;
  skillCategory: string;
  previousLevel: number;
  newLevel: number;
  assessmentDate: Date;
  notes?: string;
  gameId?: string;
  practiceId?: string;
  videoUrl?: string;
  improvementAreas: string[];
  strengths: string[];
  nextSteps: string[];
}

export interface ProgressReport {
  playerId: string;
  period: {
    startDate: Date;
    endDate: Date;
  };
  skillProgress: {
    category: string;
    startLevel: number;
    endLevel: number;
    improvement: number;
    assessments: number;
  }[];
  gamePerformance: {
    gamesPlayed: number;
    averageRating: number;
    goals: number;
    assists: number;
    trend: 'improving' | 'stable' | 'declining';
  };
  attendance: {
    totalSessions: number;
    attended: number;
    rate: number;
  };
  achievements: {
    badgeId: string;
    badgeName: string;
    earnedDate: Date;
  }[];
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    category: string;
    suggestion: string;
    drills: string[];
  }[];
  overallGrade: string;
  summary: string;
}

export interface AIRecommendation {
  playerId: string;
  generatedAt: Date;
  currentSkillLevel: string;
  focusAreas: string[];
  recommendedDrills: {
    drillId: string;
    drillName: string;
    reason: string;
    priority: number;
    estimatedImprovement: string;
  }[];
  practicePlan: {
    duration: number;
    sessionsPerWeek: number;
    focusProgression: string[];
  };
  predictedTimeline: {
    skillLevel: string;
    estimatedWeeks: number;
  }[];
}

export class ProgressService {
  // Mock skill assessments
  private assessments: SkillAssessment[] = [
    {
      id: 'assessment_1',
      playerId: 'player_1',
      assessedBy: 'coach_1',
      skillCategory: 'passing',
      previousLevel: 3,
      newLevel: 4,
      assessmentDate: new Date(),
      notes: 'Excellent improvement in weighted passes and accuracy',
      improvementAreas: ['Long passes', 'First touch under pressure'],
      strengths: ['Short passing', 'Ball control'],
      nextSteps: ['Practice long-range passing', 'Work on vision'],
      gameId: 'game_1'
    },
    {
      id: 'assessment_2',
      playerId: 'player_2',
      assessedBy: 'coach_1',
      skillCategory: 'shooting',
      previousLevel: 4,
      newLevel: 5,
      assessmentDate: new Date(),
      notes: 'Outstanding finishing ability, especially from distance',
      improvementAreas: ['Left foot finishing'],
      strengths: ['Right foot accuracy', 'Power shots'],
      nextSteps: ['Practice weak foot', 'Maintain consistency'],
      gameId: 'game_1'
    }
  ];

  // Mock AI recommendations
  private recommendations: { [playerId: string]: AIRecommendation } = {
    'player_1': {
      playerId: 'player_1',
      generatedAt: new Date(),
      currentSkillLevel: 'intermediate',
      focusAreas: ['passing', 'ball_control', 'positioning'],
      recommendedDrills: [
        {
          drillId: 'drill_1',
          drillName: 'Basic Passing Drill',
          reason: 'Improve passing accuracy and consistency',
          priority: 1,
          estimatedImprovement: '10-15% accuracy increase in 4 weeks'
        },
        {
          drillId: 'drill_4',
          drillName: 'Advanced First Touch',
          reason: 'Enhance ball control under pressure',
          priority: 2,
          estimatedImprovement: 'Better first touch in game situations'
        }
      ],
      practicePlan: {
        duration: 60,
        sessionsPerWeek: 3,
        focusProgression: [
          'Week 1-2: Focus on basic passing technique',
          'Week 3-4: Add pressure and game-like situations',
          'Week 5-6: Combine with movement and positioning'
        ]
      },
      predictedTimeline: [
        { skillLevel: 'advanced', estimatedWeeks: 8 },
        { skillLevel: 'expert', estimatedWeeks: 16 }
      ]
    }
  };

  /**
   * Record skill assessment
   */
  async recordSkillAssessment(assessmentData: Omit<SkillAssessment, 'id' | 'assessmentDate'>): Promise<SkillAssessment> {
    try {
      const assessment: SkillAssessment = {
        ...assessmentData,
        id: `assessment_${Date.now()}`,
        assessmentDate: new Date()
      };

      this.assessments.push(assessment);

      // Generate AI recommendations based on assessment
      await this.generateAIRecommendations(assessment.playerId);

      logger.info(`Skill assessment recorded for player: ${assessment.playerId}, ${assessment.skillCategory} -> level ${assessment.newLevel}`);
      return assessment;
    } catch (error) {
      logger.error('Error recording skill assessment:', error);
      throw error;
    }
  }

  /**
   * Get skill assessments for player
   */
  async getPlayerAssessments(playerId: string): Promise<SkillAssessment[]> {
    try {
      const playerAssessments = this.assessments
        .filter(a => a.playerId === playerId)
        .sort((a, b) => b.assessmentDate.getTime() - a.assessmentDate.getTime());

      logger.info(`Retrieved ${playerAssessments.length} assessments for player: ${playerId}`);
      return playerAssessments;
    } catch (error) {
      logger.error('Error getting player assessments:', error);
      throw error;
    }
  }

  /**
   * Generate progress report for player
   */
  async generateProgressReport(
    playerId: string,
    startDate: Date,
    endDate: Date
  ): Promise<ProgressReport> {
    try {
      // Get assessments in the period
      const periodAssessments = this.assessments.filter(a =>
        a.playerId === playerId &&
        a.assessmentDate >= startDate &&
        a.assessmentDate <= endDate
      );

      // Calculate skill progress
      const skillCategories = [...new Set(periodAssessments.map(a => a.skillCategory))];
      const skillProgress = skillCategories.map(category => {
        const categoryAssessments = periodAssessments.filter(a => a.skillCategory === category);
        const firstAssessment = categoryAssessments[categoryAssessments.length - 1];
        const lastAssessment = categoryAssessments[0];

        return {
          category,
          startLevel: firstAssessment?.previousLevel || 0,
          endLevel: lastAssessment?.newLevel || 0,
          improvement: (lastAssessment?.newLevel || 0) - (firstAssessment?.previousLevel || 0),
          assessments: categoryAssessments.length
        };
      });

      // Mock game performance data
      const gamePerformance = {
        gamesPlayed: 8,
        averageRating: 7.8,
        goals: 5,
        assists: 3,
        trend: 'improving' as const
      };

      // Mock attendance data
      const attendance = {
        totalSessions: 12,
        attended: 10,
        rate: 0.83
      };

      // Mock achievements
      const achievements = [
        { badgeId: 'badge_1', badgeName: 'Consistent Performer', earnedDate: new Date() }
      ];

      // Generate AI recommendations
      const recommendations = await this.generateRecommendations(playerId, skillProgress);

      // Calculate overall grade
      const avgImprovement = skillProgress.reduce((sum, skill) => sum + skill.improvement, 0) / skillProgress.length;
      const overallGrade = avgImprovement >= 0.5 ? 'A' : avgImprovement >= 0.3 ? 'B' : 'C';

      // Generate summary
      const summary = `Player showed ${avgImprovement >= 0.5 ? 'excellent' : avgImprovement >= 0.3 ? 'good' : 'steady'} progress across ${skillProgress.length} skill areas. Game performance is ${gamePerformance.trend} with strong attendance.`;

      const report: ProgressReport = {
        playerId,
        period: { startDate, endDate },
        skillProgress,
        gamePerformance,
        attendance,
        achievements,
        recommendations,
        overallGrade,
        summary
      };

      logger.info(`Generated progress report for player: ${playerId}`);
      return report;
    } catch (error) {
      logger.error('Error generating progress report:', error);
      throw error;
    }
  }

  /**
   * Get AI recommendations for player
   */
  async getAIRecommendations(playerId: string): Promise<AIRecommendation | null> {
    try {
      const recommendations = this.recommendations[playerId];
      if (recommendations) {
        logger.info(`Retrieved AI recommendations for player: ${playerId}`);
      }
      return recommendations || null;
    } catch (error) {
      logger.error('Error getting AI recommendations:', error);
      throw error;
    }
  }

  /**
   * Generate AI recommendations based on player data
   */
  private async generateAIRecommendations(playerId: string): Promise<AIRecommendation> {
    try {
      // Get recent assessments for the player
      const recentAssessments = this.assessments
        .filter(a => a.playerId === playerId)
        .sort((a, b) => b.assessmentDate.getTime() - a.assessmentDate.getTime())
        .slice(0, 5);

      // Analyze weaknesses and strengths
      const skillLevels: { [category: string]: number } = {};
      recentAssessments.forEach(assessment => {
        skillLevels[assessment.skillCategory] = assessment.newLevel;
      });

      // Find areas for improvement (levels 1-3)
      const focusAreas = Object.entries(skillLevels)
        .filter(([_, level]) => level <= 3)
        .map(([category, _]) => category);

      // Generate drill recommendations based on focus areas
      const recommendedDrills = [];
      for (const area of focusAreas.slice(0, 3)) {
        // Find relevant drills for this skill area
        const relevantDrills = [
          {
            drillId: `drill_${area}_1`,
            drillName: `${area.charAt(0).toUpperCase() + area.slice(1)} Foundation`,
            reason: `Build strong fundamentals in ${area}`,
            priority: focusAreas.indexOf(area) + 1,
            estimatedImprovement: '15-20% improvement in 6 weeks'
          },
          {
            drillId: `drill_${area}_2`,
            drillName: `Advanced ${area.charAt(0).toUpperCase() + area.slice(1)}`,
            reason: `Take ${area} skills to the next level`,
            priority: focusAreas.indexOf(area) + 2,
            estimatedImprovement: 'Advanced techniques and consistency'
          }
        ];
        recommendedDrills.push(...relevantDrills);
      }

      // Determine current skill level
      const avgLevel = Object.values(skillLevels).reduce((sum, level) => sum + level, 0) / Object.values(skillLevels).length;
      let currentSkillLevel = 'beginner';
      if (avgLevel >= 4) currentSkillLevel = 'advanced';
      else if (avgLevel >= 2.5) currentSkillLevel = 'intermediate';

      // Generate practice plan
      const practicePlan = {
        duration: 45,
        sessionsPerWeek: 3,
        focusProgression: [
          'Week 1: Focus on technique and form',
          'Week 2-3: Add speed and pressure',
          'Week 4: Game-like situations and decision making'
        ]
      };

      // Predict improvement timeline
      const predictedTimeline = [
        { skillLevel: 'intermediate', estimatedWeeks: 6 },
        { skillLevel: 'advanced', estimatedWeeks: 12 }
      ];

      const recommendation: AIRecommendation = {
        playerId,
        generatedAt: new Date(),
        currentSkillLevel,
        focusAreas,
        recommendedDrills: recommendedDrills.slice(0, 5),
        practicePlan,
        predictedTimeline
      };

      this.recommendations[playerId] = recommendation;

      logger.info(`Generated AI recommendations for player: ${playerId}`);
      return recommendation;
    } catch (error) {
      logger.error('Error generating AI recommendations:', error);
      throw error;
    }
  }

  /**
   * Generate personalized recommendations
   */
  private async generateRecommendations(
    playerId: string,
    skillProgress: ProgressReport['skillProgress']
  ): Promise<ProgressReport['recommendations']> {
    try {
      const recommendations = [];

      // Analyze skill progress for recommendations
      const strugglingSkills = skillProgress.filter(skill => skill.improvement < 0.2);
      const improvingSkills = skillProgress.filter(skill => skill.improvement > 0.5);

      // High priority: Skills that need immediate attention
      strugglingSkills.forEach(skill => {
        recommendations.push({
          priority: 'high' as const,
          category: skill.category,
          suggestion: `Focus on ${skill.category} fundamentals with targeted drills`,
          drills: [`drill_${skill.category}_1`, `drill_${skill.category}_2`]
        });
      });

      // Medium priority: Maintain momentum on improving skills
      improvingSkills.forEach(skill => {
        recommendations.push({
          priority: 'medium' as const,
          category: skill.category,
          suggestion: `Continue developing ${skill.category} with advanced techniques`,
          drills: [`drill_${skill.category}_advanced`]
        });
      });

      // Low priority: General improvement suggestions
      if (recommendations.length < 3) {
        recommendations.push({
          priority: 'low' as const,
          category: 'overall_fitness',
          suggestion: 'Work on speed and agility to support all skills',
          drills: ['fitness_drills', 'agility_ladder']
        });
      }

      logger.info(`Generated ${recommendations.length} recommendations for player: ${playerId}`);
      return recommendations;
    } catch (error) {
      logger.error('Error generating recommendations:', error);
      throw error;
    }
  }

  /**
   * Get player progress trends
   */
  async getPlayerProgressTrends(playerId: string, days: number = 30): Promise<{
    skillTrends: { [category: string]: { date: Date; level: number }[] };
    performanceTrend: { date: Date; rating: number }[];
    attendanceTrend: { date: Date; rate: number }[];
  }> {
    try {
      const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      // Get assessments in the period
      const recentAssessments = this.assessments.filter(a =>
        a.playerId === playerId && a.assessmentDate >= cutoffDate
      );

      // Group by skill category
      const skillTrends: { [category: string]: { date: Date; level: number }[] } = {};
      recentAssessments.forEach(assessment => {
        if (!skillTrends[assessment.skillCategory]) {
          skillTrends[assessment.skillCategory] = [];
        }
        skillTrends[assessment.skillCategory].push({
          date: assessment.assessmentDate,
          level: assessment.newLevel
        });
      });

      // Mock performance trend
      const performanceTrend = Array.from({ length: days / 5 }, (_, i) => ({
        date: new Date(Date.now() - (days - i * 5) * 24 * 60 * 60 * 1000),
        rating: 6.5 + Math.random() * 2.5 // Random rating between 6.5-9.0
      }));

      // Mock attendance trend
      const attendanceTrend = Array.from({ length: days / 7 }, (_, i) => ({
        date: new Date(Date.now() - (days - i * 7) * 24 * 60 * 60 * 1000),
        rate: 0.7 + Math.random() * 0.3 // Random rate between 0.7-1.0
      }));

      logger.info(`Generated progress trends for player: ${playerId}`);
      return {
        skillTrends,
        performanceTrend,
        attendanceTrend
      };
    } catch (error) {
      logger.error('Error getting player progress trends:', error);
      throw error;
    }
  }

  /**
   * Compare player progress with team average
   */
  async compareWithTeamAverage(playerId: string): Promise<{
    playerId: string;
    teamAverage: {
      skillLevel: number;
      gameRating: number;
      attendance: number;
    };
    playerPerformance: {
      skillLevel: number;
      gameRating: number;
      attendance: number;
    };
    comparison: {
      skillLevel: 'above' | 'average' | 'below';
      gameRating: 'above' | 'average' | 'below';
      attendance: 'above' | 'average' | 'below';
    };
  }> {
    try {
      // Mock team averages
      const teamAverage = {
        skillLevel: 3.2,
        gameRating: 7.1,
        attendance: 0.85
      };

      // Get player data (mock)
      const playerAssessments = this.assessments.filter(a => a.playerId === playerId);
      const avgSkillLevel = playerAssessments.length > 0
        ? playerAssessments.reduce((sum, a) => sum + a.newLevel, 0) / playerAssessments.length
        : 3.0;

      const playerPerformance = {
        skillLevel: avgSkillLevel,
        gameRating: 7.8, // Mock
        attendance: 0.92  // Mock
      };

      // Calculate comparisons
      const comparison = {
        skillLevel: playerPerformance.skillLevel > teamAverage.skillLevel ? 'above' as const :
                   playerPerformance.skillLevel === teamAverage.skillLevel ? 'average' as const : 'below' as const,
        gameRating: playerPerformance.gameRating > teamAverage.gameRating ? 'above' as const :
                   playerPerformance.gameRating === teamAverage.gameRating ? 'average' as const : 'below' as const,
        attendance: playerPerformance.attendance > teamAverage.attendance ? 'above' as const :
                   playerPerformance.attendance === teamAverage.attendance ? 'average' as const : 'below' as const
      };

      logger.info(`Generated team comparison for player: ${playerId}`);
      return {
        playerId,
        teamAverage,
        playerPerformance,
        comparison
      };
    } catch (error) {
      logger.error('Error comparing with team average:', error);
      throw error;
    }
  }
}