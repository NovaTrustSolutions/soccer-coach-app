import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
} from 'react-native';
import { VideoAnalysisResult, TechniqueMetrics, AnalysisType } from '../services/VideoAnalysisService';

interface AnalysisResultsProps {
  analysisResult: VideoAnalysisResult;
  onRetake?: () => void;
  onSave?: (result: VideoAnalysisResult) => void;
  onShare?: (result: VideoAnalysisResult) => void;
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({
  analysisResult,
  onRetake,
  onSave,
  onShare,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'feedback'>('overview');

  const handleSave = () => {
    if (onSave) {
      onSave(analysisResult);
      Alert.alert('Success', 'Analysis saved to your progress!');
    }
  };

  const handleShare = async () => {
    if (onShare) {
      onShare(analysisResult);
    } else {
      // Default sharing functionality
      try {
        const result = await Share.share({
          message: `Check out my ${analysisResult.analysisType} analysis! Score: ${Math.round(analysisResult.performanceScore * 100)}%`,
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    }
  };

  const renderOverallScore = () => {
    const score = Math.round(analysisResult.performanceScore * 100);
    const getScoreColor = (score: number) => {
      if (score >= 80) return '#4CAF50';
      if (score >= 60) return '#FF9800';
      return '#f44336';
    };

    const getScoreGrade = (score: number) => {
      if (score >= 90) return 'Excellent';
      if (score >= 80) return 'Good';
      if (score >= 70) return 'Fair';
      if (score >= 60) return 'Needs Work';
      return 'Poor';
    };

    return (
      <View style={styles.scoreContainer}>
        <Text style={styles.scoreTitle}>Overall Performance</Text>
        <View style={[styles.scoreCircle, { borderColor: getScoreColor(score) }]}>
          <Text style={[styles.scoreText, { color: getScoreColor(score) }]}>
            {score}%
          </Text>
        </View>
        <Text style={[styles.scoreGrade, { color: getScoreColor(score) }]}>
          {getScoreGrade(score)}
        </Text>
        <Text style={styles.analysisType}>
          {analysisResult.analysisType.charAt(0).toUpperCase() + analysisResult.analysisType.slice(1)} Analysis
        </Text>
      </View>
    );
  };

  const renderMetricsTab = () => {
    const metrics = analysisResult.techniqueMetrics;

    const renderMetricBar = (label: string, value: number, color: string) => (
      <View style={styles.metricItem} key={label}>
        <View style={styles.metricHeader}>
          <Text style={styles.metricLabel}>{label}</Text>
          <Text style={[styles.metricValue, { color }]}>{Math.round(value * 100)}%</Text>
        </View>
        <View style={styles.metricBar}>
          <View
            style={[
              styles.metricFill,
              {
                width: `${value * 100}%`,
                backgroundColor: color,
              },
            ]}
          />
        </View>
      </View>
    );

    return (
      <ScrollView style={styles.tabContent}>
        <Text style={styles.tabTitle}>Technique Metrics</Text>

        {renderMetricBar('Balance', metrics.balance, '#4CAF50')}
        {renderMetricBar('Coordination', metrics.coordination, '#2196F3')}
        {renderMetricBar('Power', metrics.power, '#FF9800')}
        {renderMetricBar('Accuracy', metrics.accuracy, '#9C27B0')}
        {renderMetricBar('Form', metrics.form, '#F44336')}

        <View style={styles.metricsSummary}>
          <Text style={styles.summaryTitle}>Key Insights</Text>
          <Text style={styles.summaryText}>
            {getMetricsInsight(metrics)}
          </Text>
        </View>
      </ScrollView>
    );
  };

  const renderFeedbackTab = () => {
    return (
      <ScrollView style={styles.tabContent}>
        <Text style={styles.tabTitle}>Coach Feedback</Text>

        <View style={styles.feedbackSection}>
          <Text style={styles.feedbackSectionTitle}>Strengths</Text>
          {analysisResult.feedback
            .filter(feedback => feedback.includes('Good') || feedback.includes('great') || feedback.includes('excellent'))
            .map((feedback, index) => (
              <View key={index} style={[styles.feedbackItem, styles.positiveFeedback]}>
                <Text style={styles.feedbackIcon}>✓</Text>
                <Text style={styles.feedbackText}>{feedback}</Text>
              </View>
            ))}
        </View>

        <View style={styles.feedbackSection}>
          <Text style={styles.feedbackSectionTitle}>Areas for Improvement</Text>
          {analysisResult.feedback
            .filter(feedback => !feedback.includes('Good') && !feedback.includes('great') && !feedback.includes('excellent'))
            .map((feedback, index) => (
              <View key={index} style={[styles.feedbackItem, styles.improvementFeedback]}>
                <Text style={styles.feedbackIcon}>!</Text>
                <Text style={styles.feedbackText}>{feedback}</Text>
              </View>
            ))}
        </View>

        <View style={styles.feedbackSection}>
          <Text style={styles.feedbackSectionTitle}>Training Recommendations</Text>
          <Text style={styles.recommendationText}>
            {getTrainingRecommendations(analysisResult.analysisType, analysisResult.techniqueMetrics)}
          </Text>
        </View>
      </ScrollView>
    );
  };

  const renderOverviewTab = () => {
    const topMetrics = Object.entries(analysisResult.techniqueMetrics)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);

    return (
      <ScrollView style={styles.tabContent}>
        {renderOverallScore()}

        <View style={styles.overviewSection}>
          <Text style={styles.sectionTitle}>Top Performing Areas</Text>
          {topMetrics.map(([key, value]) => (
            <View key={key} style={styles.topMetricItem}>
              <Text style={styles.topMetricLabel}>
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </Text>
              <Text style={styles.topMetricValue}>{Math.round(value * 100)}%</Text>
            </View>
          ))}
        </View>

        <View style={styles.overviewSection}>
          <Text style={styles.sectionTitle}>Quick Feedback</Text>
          <Text style={styles.quickFeedback}>
            {analysisResult.feedback[0] || 'Great performance! Keep practicing to improve.'}
          </Text>
        </View>

        {analysisResult.ballTrajectory && analysisResult.ballTrajectory.length > 0 && (
          <View style={styles.overviewSection}>
            <Text style={styles.sectionTitle}>Ball Tracking Data</Text>
            <Text style={styles.ballStats}>
              {analysisResult.ballTrajectory.length} trajectory points recorded
            </Text>
          </View>
        )}
      </ScrollView>
    );
  };

  const getMetricsInsight = (metrics: TechniqueMetrics): string => {
    const scores = Object.values(metrics);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    if (avgScore > 0.8) {
      return 'Excellent overall technique! You demonstrate strong fundamentals and consistency in your movements.';
    } else if (avgScore > 0.6) {
      return 'Good foundation with room for improvement. Focus on consistency and refining specific techniques.';
    } else {
      return 'This area needs focused training. Consider working with a coach to develop proper fundamentals.';
    }
  };

  const getTrainingRecommendations = (type: AnalysisType, metrics: TechniqueMetrics): string => {
    const recommendations: string[] = [];

    switch (type) {
      case AnalysisType.SHOOTING:
        if (metrics.power < 0.7) recommendations.push('• Practice power shooting drills');
        if (metrics.accuracy < 0.7) recommendations.push('• Work on target practice');
        if (metrics.balance < 0.7) recommendations.push('• Improve core stability exercises');
        break;
      case AnalysisType.DRIBBLING:
        if (metrics.coordination < 0.7) recommendations.push('• Practice ball control drills');
        if (metrics.balance < 0.7) recommendations.push('• Work on agility and balance');
        break;
      case AnalysisType.PASSING:
        if (metrics.accuracy < 0.7) recommendations.push('• Practice passing accuracy drills');
        if (metrics.coordination < 0.7) recommendations.push('• Work on first touch control');
        break;
      case AnalysisType.DEFENSIVE:
        if (metrics.balance < 0.7) recommendations.push('• Improve defensive stance');
        if (metrics.coordination < 0.7) recommendations.push('• Practice positioning drills');
        break;
      case AnalysisType.GOALKEEPING:
        if (metrics.coordination < 0.7) recommendations.push('• Work on reaction time drills');
        if (metrics.balance < 0.7) recommendations.push('• Practice diving technique');
        break;
    }

    return recommendations.length > 0
      ? recommendations.join('\n')
      : 'Continue practicing to maintain your current level of performance.';
  };

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'metrics' && styles.activeTab]}
          onPress={() => setActiveTab('metrics')}
        >
          <Text style={[styles.tabText, activeTab === 'metrics' && styles.activeTabText]}>
            Metrics
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'feedback' && styles.activeTab]}
          onPress={() => setActiveTab('feedback')}
        >
          <Text style={[styles.tabText, activeTab === 'feedback' && styles.activeTabText]}>
            Feedback
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.contentContainer}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'metrics' && renderMetricsTab()}
        {activeTab === 'feedback' && renderFeedbackTab()}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={styles.retakeButton} onPress={onRetake}>
          <Text style={styles.retakeButtonText}>Retake Video</Text>
        </TouchableOpacity>

        <View style={styles.primaryActions}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Progress</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Text style={styles.shareButtonText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#4CAF50',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  contentContainer: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    padding: 20,
  },
  tabTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  scoreTitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  scoreText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  scoreGrade: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 5,
  },
  analysisType: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  overviewSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  topMetricItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    marginBottom: 5,
  },
  topMetricLabel: {
    fontSize: 14,
    color: '#666',
  },
  topMetricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  quickFeedback: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 20,
  },
  ballStats: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  metricItem: {
    marginBottom: 15,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  metricLabel: {
    fontSize: 14,
    color: '#666',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  metricBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  metricFill: {
    height: '100%',
    borderRadius: 4,
  },
  metricsSummary: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  summaryText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  feedbackSection: {
    marginBottom: 20,
  },
  feedbackSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  feedbackItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  positiveFeedback: {
    backgroundColor: '#e8f5e8',
  },
  improvementFeedback: {
    backgroundColor: '#fff3e0',
  },
  feedbackIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 10,
    marginTop: 2,
  },
  feedbackText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  recommendationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    padding: 15,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
  },
  actionContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  retakeButton: {
    backgroundColor: '#f44336',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  retakeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  primaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  shareButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});