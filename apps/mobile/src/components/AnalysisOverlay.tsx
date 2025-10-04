import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Pose, BallTrajectory, TechniqueMetrics, AnalysisType } from '../services/VideoAnalysisService';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface AnalysisOverlayProps {
  poses: Pose[];
  ballTrajectory?: BallTrajectory[];
  metrics?: TechniqueMetrics;
  analysisType: AnalysisType;
  isVisible: boolean;
  showMetrics?: boolean;
}

export const AnalysisOverlay: React.FC<AnalysisOverlayProps> = ({
  poses,
  ballTrajectory = [],
  metrics,
  analysisType,
  isVisible,
  showMetrics = true,
}) => {
  const [currentPoses, setCurrentPoses] = useState<Pose[]>([]);
  const [currentBalls, setCurrentBalls] = useState<BallTrajectory[]>([]);

  useEffect(() => {
    if (!isVisible) return;

    // Update poses and ball positions periodically
    const interval = setInterval(() => {
      const now = Date.now();
      const recentPoses = poses.filter(pose => now - pose.timestamp < 1000); // Last second
      const recentBalls = ballTrajectory.filter(ball => now - ball.timestamp < 1000);

      setCurrentPoses(recentPoses);
      setCurrentBalls(recentBalls);
    }, 100); // Update every 100ms

    return () => clearInterval(interval);
  }, [poses, ballTrajectory, isVisible]);

  const renderPoseSkeleton = () => {
    if (currentPoses.length === 0) return null;

    const latestPose = currentPoses[currentPoses.length - 1];

    return (
      <View style={styles.skeletonContainer}>
        {/* Render pose landmarks */}
        {latestPose.landmarks.map((landmark, index) => {
          // Define key body connections for skeleton
          const connections = [
            // Head to shoulders
            [0, 1], [1, 2],
            // Arms
            [2, 3], [3, 4], [2, 5], [5, 6],
            // Torso
            [2, 8], [8, 9],
            // Legs
            [9, 10], [10, 11], [9, 12], [12, 13],
          ];

          return (
            <React.Fragment key={index}>
              {/* Render landmark point */}
              <View
                style={[
                  styles.landmark,
                  {
                    left: `${(landmark.x / 100) * screenWidth}%`,
                    top: `${(landmark.y / 100) * screenHeight}%`,
                    backgroundColor: getLandmarkColor(index, landmark.visibility),
                    opacity: landmark.visibility || 0.8,
                  },
                ]}
              />

              {/* Render connections between landmarks */}
              {connections
                .filter(([start, end]) => start === index)
                .map(([start, end]) => {
                  const endLandmark = latestPose.landmarks[end];
                  if (!endLandmark) return null;

                  return (
                    <View
                      key={`${start}-${end}`}
                      style={[
                        styles.connection,
                        {
                          left: `${(landmark.x / 100) * screenWidth}%`,
                          top: `${(landmark.y / 100) * screenHeight}%`,
                          width: Math.sqrt(
                            Math.pow((endLandmark.x - landmark.x) / 100 * screenWidth, 2) +
                            Math.pow((endLandmark.y - landmark.y) / 100 * screenHeight, 2)
                          ),
                          transform: [
                            {
                              rotate: `${Math.atan2(
                                (endLandmark.y - landmark.y) / 100 * screenHeight,
                                (endLandmark.x - landmark.x) / 100 * screenWidth
                              )}rad`,
                            },
                          ],
                        },
                      ]}
                    />
                  );
                })}
            </React.Fragment>
          );
        })}
      </View>
    );
  };

  const renderBallTracking = () => {
    if (currentBalls.length === 0) return null;

    return (
      <View style={styles.ballContainer}>
        {currentBalls.map((ball, index) => (
          <View
            key={index}
            style={[
              styles.ball,
              {
                left: `${(ball.x / 100) * screenWidth}%`,
                top: `${(ball.y / 100) * screenHeight}%`,
              },
            ]}
          >
            {/* Ball trajectory trail */}
            {index > 0 && (
              <View
                style={[
                  styles.ballTrail,
                  {
                    left: `${((currentBalls[index - 1].x - ball.x) / 100) * screenWidth}%`,
                    top: `${((currentBalls[index - 1].y - ball.y) / 100) * screenHeight}%`,
                    width: Math.sqrt(
                      Math.pow((currentBalls[index - 1].x - ball.x) / 100 * screenWidth, 2) +
                      Math.pow((currentBalls[index - 1].y - ball.y) / 100 * screenHeight, 2)
                    ),
                    transform: [
                      {
                        rotate: `${Math.atan2(
                          (currentBalls[index - 1].y - ball.y) / 100 * screenHeight,
                          (currentBalls[index - 1].x - ball.x) / 100 * screenWidth
                        )}rad`,
                      },
                    ],
                  },
                ]}
              />
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderRealTimeMetrics = () => {
    if (!showMetrics || !metrics) return null;

    return (
      <View style={styles.metricsContainer}>
        <Text style={styles.analysisTypeText}>
          {analysisType.charAt(0).toUpperCase() + analysisType.slice(1)} Analysis
        </Text>

        <View style={styles.metricsGrid}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Balance</Text>
            <Text style={styles.metricValue}>{Math.round(metrics.balance * 100)}%</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Coordination</Text>
            <Text style={styles.metricValue}>{Math.round(metrics.coordination * 100)}%</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Power</Text>
            <Text style={styles.metricValue}>{Math.round(metrics.power * 100)}%</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Accuracy</Text>
            <Text style={styles.metricValue}>{Math.round(metrics.accuracy * 100)}%</Text>
          </View>
        </View>

        {/* Real-time feedback */}
        <View style={styles.feedbackContainer}>
          <Text style={styles.feedbackTitle}>Live Feedback</Text>
          <Text style={styles.feedbackText}>
            {getRealTimeFeedback(analysisType, metrics)}
          </Text>
        </View>
      </View>
    );
  };

  const getLandmarkColor = (index: number, visibility?: number): string => {
    if (!visibility || visibility < 0.5) return '#ff9800'; // Orange for low confidence

    // Color code different body parts
    if (index < 5) return '#4CAF50'; // Green for head/shoulders
    if (index < 9) return '#2196F3'; // Blue for arms
    if (index < 13) return '#FF9800'; // Orange for torso
    return '#9C27B0'; // Purple for legs
  };

  const getRealTimeFeedback = (type: AnalysisType, metrics: TechniqueMetrics): string => {
    const feedback: string[] = [];

    switch (type) {
      case AnalysisType.SHOOTING:
        if (metrics.balance < 0.7) feedback.push('Improve your balance');
        if (metrics.power < 0.6) feedback.push('Generate more power');
        if (metrics.accuracy < 0.7) feedback.push('Focus on accuracy');
        break;
      case AnalysisType.DRIBBLING:
        if (metrics.coordination < 0.7) feedback.push('Better ball control needed');
        if (metrics.balance < 0.6) feedback.push('Lower your center of gravity');
        break;
      case AnalysisType.PASSING:
        if (metrics.accuracy < 0.7) feedback.push('Lock your ankle');
        if (metrics.coordination < 0.6) feedback.push('Follow through');
        break;
      case AnalysisType.DEFENSIVE:
        if (metrics.balance < 0.6) feedback.push('Stay on your toes');
        if (metrics.coordination < 0.7) feedback.push('Better positioning');
        break;
      case AnalysisType.GOALKEEPING:
        if (metrics.coordination < 0.6) feedback.push('Watch the ball');
        if (metrics.balance < 0.7) feedback.push('Set your feet');
        break;
    }

    return feedback.length > 0 ? feedback[0] : 'Good technique!';
  };

  if (!isVisible) return null;

  return (
    <View style={styles.container}>
      {renderPoseSkeleton()}
      {renderBallTracking()}
      {renderRealTimeMetrics()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  skeletonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  landmark: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 2,
  },
  connection: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#4CAF50',
    zIndex: 1,
  },
  ballContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  ball: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#4CAF50',
    zIndex: 3,
  },
  ballTrail: {
    position: 'absolute',
    height: 2,
    backgroundColor: 'rgba(76, 175, 80, 0.5)',
    zIndex: 2,
  },
  metricsContainer: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 15,
    borderRadius: 10,
  },
  analysisTypeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  metricItem: {
    width: '50%',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricLabel: {
    color: '#ccc',
    fontSize: 12,
    marginBottom: 2,
  },
  metricValue: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: 'bold',
  },
  feedbackContainer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    paddingTop: 10,
  },
  feedbackTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  feedbackText: {
    color: '#4CAF50',
    fontSize: 12,
    textAlign: 'center',
  },
});