import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { VideoAnalysisResult, Pose, BallTrajectory } from '../services/VideoAnalysisService';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface VideoPlayerProps {
  videoUri?: string;
  analysisResult?: VideoAnalysisResult;
  onPlay?: () => void;
  onPause?: () => void;
  onSeek?: (position: number) => void;
  autoPlay?: boolean;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUri,
  analysisResult,
  onPlay,
  onPause,
  onSeek,
  autoPlay = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showOverlay, setShowOverlay] = useState(true);

  const playbackRef = useRef<any>(null);

  useEffect(() => {
    if (videoUri && autoPlay) {
      loadVideo();
    }
  }, [videoUri, autoPlay]);

  const loadVideo = async () => {
    if (!videoUri) return;

    try {
      setIsLoading(true);
      // TODO: Integrate with react-native-video for actual video loading
      console.log('Loading video:', videoUri);

      // Simulate video loading
      setTimeout(() => {
        setIsLoading(false);
        setDuration(30); // Mock 30 second duration
      }, 1000);

    } catch (error) {
      console.error('Failed to load video:', error);
      Alert.alert('Video Error', 'Failed to load video for playback');
    }
  };

  const togglePlayback = async () => {
    try {
      if (isPlaying) {
        // TODO: Integrate with react-native-video pause
        setIsPlaying(false);
        onPause?.();
      } else {
        // TODO: Integrate with react-native-video play
        setIsPlaying(true);
        onPlay?.();
      }
    } catch (error) {
      console.error('Playback toggle failed:', error);
    }
  };

  const handleSeek = (position: number) => {
    try {
      // TODO: Integrate with react-native-video seek
      setCurrentTime(position);
      onSeek?.(position);
    } catch (error) {
      console.error('Seek failed:', error);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = (): number => {
    return duration > 0 ? (currentTime / duration) * 100 : 0;
  };

  const renderPoseOverlay = () => {
    if (!analysisResult || !showOverlay) return null;

    const currentPoses = analysisResult.poses.filter(
      pose => Math.abs(pose.timestamp - currentTime * 1000) < 500 // Within 500ms
    );

    if (currentPoses.length === 0) return null;

    const latestPose = currentPoses[currentPoses.length - 1];

    return (
      <View style={styles.poseOverlay}>
        {/* Render pose landmarks as circles */}
        {latestPose.landmarks.map((landmark, index) => (
          <View
            key={index}
            style={[
              styles.poseLandmark,
              {
                left: `${(landmark.x / 100) * screenWidth}%`,
                top: (landmark.y / 100) * (screenHeight * 0.6), // Scale to video area
                backgroundColor: landmark.visibility && landmark.visibility > 0.5 ? '#4CAF50' : '#ff9800',
              },
            ]}
          />
        ))}

        {/* Render connections between landmarks for skeleton */}
        <svg style={styles.poseSkeleton} width={screenWidth} height={screenHeight * 0.6}>
          {/* Draw skeleton connections - simplified version */}
          {latestPose.landmarks.length > 0 && (
            <circle
              cx={(latestPose.landmarks[0]?.x / 100) * screenWidth}
              cy={(latestPose.landmarks[0]?.y / 100) * (screenHeight * 0.6)}
              r="3"
              fill="#4CAF50"
            />
          )}
        </svg>
      </View>
    );
  };

  const renderBallTrajectory = () => {
    if (!analysisResult?.ballTrajectory || !showOverlay) return null;

    const currentBalls = analysisResult.ballTrajectory.filter(
      ball => Math.abs(ball.timestamp - currentTime * 1000) < 500
    );

    return (
      <View style={styles.ballOverlay}>
        {currentBalls.map((ball, index) => (
          <View
            key={index}
            style={[
              styles.ballIndicator,
              {
                left: `${(ball.x / 100) * screenWidth}%`,
                top: (ball.y / 100) * (screenHeight * 0.6),
              },
            ]}
          />
        ))}
      </View>
    );
  };

  const renderAnalysisInfo = () => {
    if (!analysisResult || !showOverlay) return null;

    return (
      <View style={styles.analysisInfo}>
        <View style={styles.metricsContainer}>
          <Text style={styles.metricsTitle}>Performance Metrics</Text>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Balance:</Text>
            <Text style={styles.metricValue}>{Math.round(analysisResult.techniqueMetrics.balance * 100)}%</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Coordination:</Text>
            <Text style={styles.metricValue}>{Math.round(analysisResult.techniqueMetrics.coordination * 100)}%</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Power:</Text>
            <Text style={styles.metricValue}>{Math.round(analysisResult.techniqueMetrics.power * 100)}%</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Accuracy:</Text>
            <Text style={styles.metricValue}>{Math.round(analysisResult.techniqueMetrics.accuracy * 100)}%</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Form:</Text>
            <Text style={styles.metricValue}>{Math.round(analysisResult.techniqueMetrics.form * 100)}%</Text>
          </View>
        </View>

        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Overall Score</Text>
          <Text style={styles.scoreValue}>{Math.round(analysisResult.performanceScore * 100)}%</Text>
        </View>

        <View style={styles.feedbackContainer}>
          <Text style={styles.feedbackTitle}>Feedback</Text>
          {analysisResult.feedback.map((item, index) => (
            <Text key={index} style={styles.feedbackItem}>• {item}</Text>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Video Display Area */}
      <View style={styles.videoContainer}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loadingText}>Loading video...</Text>
          </View>
        ) : (
          <>
            {/* Video placeholder - replace with actual video component */}
            <View style={styles.videoPlaceholder}>
              <Text style={styles.videoPlaceholderText}>Video Player</Text>
              <Text style={styles.videoPlaceholderSubtext}>
                {videoUri ? 'Video loaded' : 'No video loaded'}
              </Text>
            </View>

            {/* Analysis overlays */}
            {renderPoseOverlay()}
            {renderBallTrajectory()}
          </>
        )}

        {/* Video controls overlay */}
        <View style={styles.controlsOverlay}>
          {/* Play/Pause button */}
          <TouchableOpacity
            style={styles.playPauseButton}
            onPress={togglePlayback}
          >
            <Text style={styles.playPauseText}>
              {isPlaying ? '⏸' : '▶'}
            </Text>
          </TouchableOpacity>

          {/* Progress bar */}
          <View style={styles.progressContainer}>
            <TouchableOpacity
              style={styles.progressBar}
              onPress={(e) => {
                const rect = e.nativeEvent;
                // TODO: Calculate seek position based on touch location
              }}
            >
              <View
                style={[
                  styles.progressFill,
                  { width: `${getProgressPercentage()}%` }
                ]}
              />
            </TouchableOpacity>
          </View>

          {/* Time display */}
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </Text>
          </View>

          {/* Overlay toggle */}
          <TouchableOpacity
            style={styles.overlayToggle}
            onPress={() => setShowOverlay(!showOverlay)}
          >
            <Text style={styles.overlayToggleText}>
              {showOverlay ? '👁' : '🙈'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Analysis information panel */}
      {renderAnalysisInfo()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 10,
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111',
  },
  videoPlaceholderText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  videoPlaceholderSubtext: {
    color: '#ccc',
    fontSize: 14,
    marginTop: 8,
  },
  controlsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  playPauseButton: {
    backgroundColor: 'rgba(76, 175, 80, 0.8)',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 15,
  },
  playPauseText: {
    color: '#fff',
    fontSize: 24,
  },
  progressContainer: {
    marginBottom: 10,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  timeContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  timeText: {
    color: '#fff',
    fontSize: 12,
  },
  overlayToggle: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayToggleText: {
    color: '#fff',
    fontSize: 20,
  },
  poseOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  poseLandmark: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    zIndex: 2,
  },
  poseSkeleton: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1,
  },
  ballOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  ballIndicator: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#4CAF50',
    zIndex: 3,
  },
  analysisInfo: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 15,
    borderRadius: 10,
  },
  metricsContainer: {
    marginBottom: 15,
  },
  metricsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  metricRow: {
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
    color: '#4CAF50',
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  scoreLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  feedbackContainer: {
    marginTop: 10,
  },
  feedbackTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  feedbackItem: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
    marginBottom: 4,
  },
});