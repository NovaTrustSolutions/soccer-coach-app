import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { VideoAnalysisService, AnalysisType, videoAnalysisService } from '../services/VideoAnalysisService';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface VideoRecorderProps {
  analysisType: AnalysisType;
  onRecordingComplete: (result: string) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
}

export const VideoRecorder: React.FC<VideoRecorderProps> = ({
  analysisType,
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const intervalRef = useRef<number | null>(null);
  const sessionIdRef = useRef<string>(`session_${Date.now()}`);

  useEffect(() => {
    checkPermissions();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const checkPermissions = async () => {
    try {
      // TODO: Integrate with react-native-permissions for actual camera permission check
      // For now, we'll simulate permission granted
      setHasPermission(true);
    } catch (error) {
      console.error('Permission check failed:', error);
      setHasPermission(false);
    }
  };

  const requestPermissions = async () => {
    try {
      // TODO: Integrate with react-native-permissions for actual permission request
      setHasPermission(true);
    } catch (error) {
      console.error('Permission request failed:', error);
      Alert.alert('Permission Denied', 'Camera permission is required for video analysis');
    }
  };

  const startRecording = async () => {
    if (!hasPermission) {
      await requestPermissions();
      return;
    }

    try {
      setIsLoading(true);

      // Set analysis type in the service
      videoAnalysisService.setAnalysisType(analysisType);

      // Start recording through the service
      await videoAnalysisService.startRecording(sessionIdRef.current);

      setIsRecording(true);
      setRecordingTime(0);
      onRecordingStart?.();

      // Start timer for recording duration
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 30) { // Max 30 seconds for analysis
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Recording Error', 'Failed to start video recording');
    } finally {
      setIsLoading(false);
    }
  };

  const stopRecording = async () => {
    if (!isRecording) return;

    try {
      setIsLoading(true);

      // Stop recording and get analysis result
      const result = await videoAnalysisService.stopRecording();

      setIsRecording(false);
      onRecordingStop?.();

      // Clear timer
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      // Pass result to parent component
      onRecordingComplete(result);

    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Recording Error', 'Failed to stop video recording');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRecordingProgress = (): number => {
    return Math.min((recordingTime / 30) * 100, 100); // 30 second max
  };

  if (hasPermission === null) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.permissionText}>Checking permissions...</Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.permissionText}>Camera permission required</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermissions}>
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera Preview Area */}
      <View style={styles.previewContainer}>
        <View style={styles.previewOverlay}>
          {/* Recording indicator */}
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>REC</Text>
            </View>
          )}

          {/* Timer */}
          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>
              {formatTime(recordingTime)}
            </Text>
          </View>

          {/* Analysis type indicator */}
          <View style={styles.analysisTypeContainer}>
            <Text style={styles.analysisTypeText}>
              {analysisType.charAt(0).toUpperCase() + analysisType.slice(1)} Analysis
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBar,
              { width: `${getRecordingProgress()}%` }
            ]}
          />
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        {!isRecording ? (
          <TouchableOpacity
            style={[styles.recordButton, styles.recordButtonStart]}
            onPress={startRecording}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text style={styles.recordButtonText}>Start Recording</Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.recordButton, styles.recordButtonStop]}
            onPress={stopRecording}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text style={styles.recordButtonText}>Stop Recording</Text>
            )}
          </TouchableOpacity>
        )}

        {/* Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>Recording Tips:</Text>
          <Text style={styles.tipsText}>
            • Ensure good lighting{'\n'}
            • Keep the camera steady{'\n'}
            • Capture the full movement{'\n'}
            • Stay within the frame
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  previewContainer: {
    flex: 1,
    position: 'relative',
  },
  previewOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    padding: 20,
    zIndex: 1,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginRight: 8,
  },
  recordingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  timerContainer: {
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  timerText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  analysisTypeContainer: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(76, 175, 80, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  analysisTypeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  progressContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  controlsContainer: {
    padding: 20,
    backgroundColor: '#000',
  },
  recordButton: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 20,
    minWidth: 200,
  },
  recordButtonStart: {
    backgroundColor: '#4CAF50',
  },
  recordButtonStop: {
    backgroundColor: '#f44336',
  },
  recordButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  permissionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tipsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 15,
    borderRadius: 10,
  },
  tipsTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tipsText: {
    color: '#ccc',
    fontSize: 12,
    lineHeight: 18,
  },
});