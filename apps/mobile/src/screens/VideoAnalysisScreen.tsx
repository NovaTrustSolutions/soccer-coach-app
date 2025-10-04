import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  VideoRecorder,
  VideoPlayer,
  AnalysisOverlay,
  AnalysisResults,
} from '../components';
import {
  analysisWorkflowService,
  AnalysisSession,
  Drill,
  Player,
} from '../services/AnalysisWorkflowService';
import { AnalysisType, VideoAnalysisResult } from '../services/VideoAnalysisService';

type AnalysisPhase = 'setup' | 'recording' | 'results';

export const VideoAnalysisScreen: React.FC = () => {
  const [currentPhase, setCurrentPhase] = useState<AnalysisPhase>('setup');
  const [selectedAnalysisType, setSelectedAnalysisType] = useState<AnalysisType>(AnalysisType.SHOOTING);
  const [selectedDrill, setSelectedDrill] = useState<Drill | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(null);
  const [currentSession, setCurrentSession] = useState<AnalysisSession | null>(null);
  const [recordingProgress, setRecordingProgress] = useState(0);
  const [availableDrills, setAvailableDrills] = useState<Drill[]>([]);

  useEffect(() => {
    // Load available drills for the selected analysis type
    const drills = analysisWorkflowService.getAvailableDrills(selectedAnalysisType);
    setAvailableDrills(drills);

    // Set up workflow callbacks
    analysisWorkflowService.setCallbacks({
      onSessionStart: (session) => {
        setCurrentSession(session);
      },
      onRecordingStart: (session) => {
        setCurrentPhase('recording');
      },
      onRecordingProgress: (progress) => {
        setRecordingProgress(progress);
      },
      onRecordingComplete: (session) => {
        console.log('Recording completed');
      },
      onProcessingStart: (session) => {
        console.log('Processing started');
      },
      onProcessingComplete: (session, result) => {
        setAnalysisResult(result);
        setCurrentPhase('results');
      },
      onError: (error) => {
        Alert.alert('Error', error);
      },
    });
  }, [selectedAnalysisType]);

  const handleStartSetup = async () => {
    try {
      const session = await analysisWorkflowService.startAnalysisSetup(
        selectedAnalysisType,
        selectedPlayer || undefined,
        selectedDrill || undefined,
        {
          duration: 30,
          enableRealTimeFeedback: true,
          enableBallTracking: selectedAnalysisType === AnalysisType.SHOOTING || selectedAnalysisType === AnalysisType.PASSING,
          enablePoseDetection: true,
          quality: 'medium',
        }
      );

      setCurrentSession(session);
    } catch (error) {
      Alert.alert('Setup Error', 'Failed to start analysis setup');
    }
  };

  const handleStartRecording = async () => {
    try {
      await analysisWorkflowService.startRecording();
    } catch (error) {
      Alert.alert('Recording Error', 'Failed to start recording');
    }
  };

  const handleStopRecording = async () => {
    try {
      const result = await analysisWorkflowService.stopRecording();
      setAnalysisResult(result);
    } catch (error) {
      Alert.alert('Recording Error', 'Failed to stop recording');
    }
  };

  const handleRetake = () => {
    setCurrentPhase('setup');
    setAnalysisResult(null);
    setRecordingProgress(0);
  };

  const handleSaveAnalysis = (result: VideoAnalysisResult) => {
    // TODO: Integrate with progress tracking system
    Alert.alert('Success', 'Analysis saved to your progress!');
  };

  const handleShareAnalysis = (result: VideoAnalysisResult) => {
    // TODO: Implement sharing functionality
    Alert.alert('Share', 'Sharing functionality will be implemented');
  };

  const renderSetupPhase = () => (
    <ScrollView style={styles.setupContainer}>
      <Text style={styles.title}>Video Analysis Setup</Text>

      {/* Analysis Type Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Analysis Type</Text>
        <View style={styles.analysisTypeGrid}>
          {Object.values(AnalysisType).map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.analysisTypeButton,
                selectedAnalysisType === type && styles.selectedAnalysisType,
              ]}
              onPress={() => setSelectedAnalysisType(type)}
            >
              <Text
                style={[
                  styles.analysisTypeText,
                  selectedAnalysisType === type && styles.selectedAnalysisTypeText,
                ]}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Drill Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Drill</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {availableDrills.map((drill) => (
            <TouchableOpacity
              key={drill.id}
              style={[
                styles.drillCard,
                selectedDrill?.id === drill.id && styles.selectedDrillCard,
              ]}
              onPress={() => setSelectedDrill(drill)}
            >
              <Text style={[
                styles.drillName,
                selectedDrill?.id === drill.id && styles.selectedDrillText,
              ]}>
                {drill.name}
              </Text>
              <Text style={[
                styles.drillDifficulty,
                selectedDrill?.id === drill.id && styles.selectedDrillText,
              ]}>
                {drill.difficulty}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Player Selection - TODO: Integrate with actual player data */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Player (Optional)</Text>
        <TouchableOpacity style={styles.playerSelector}>
          <Text style={styles.playerSelectorText}>
            {selectedPlayer ? selectedPlayer.name : 'Select Player'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Setup Instructions */}
      {selectedDrill && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          {selectedDrill.instructions.map((instruction, index) => (
            <Text key={index} style={styles.instructionText}>
              • {instruction}
            </Text>
          ))}
        </View>
      )}

      {/* Start Button */}
      <TouchableOpacity style={styles.startButton} onPress={handleStartSetup}>
        <Text style={styles.startButtonText}>Start Analysis</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderRecordingPhase = () => (
    <View style={styles.recordingContainer}>
      <VideoRecorder
        analysisType={selectedAnalysisType}
        onRecordingComplete={(result) => {
          const analysisResult: VideoAnalysisResult = JSON.parse(result);
          setAnalysisResult(analysisResult);
          setCurrentPhase('results');
        }}
        onRecordingStart={() => console.log('Recording started')}
        onRecordingStop={() => console.log('Recording stopped')}
      />

      {/* Recording Progress Indicator */}
      <View style={styles.progressIndicator}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${recordingProgress}%` }
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          Recording: {Math.round(recordingProgress)}%
        </Text>
      </View>
    </View>
  );

  const renderResultsPhase = () => (
    <View style={styles.resultsContainer}>
      {analysisResult && (
        <AnalysisResults
          analysisResult={analysisResult}
          onRetake={handleRetake}
          onSave={handleSaveAnalysis}
          onShare={handleShareAnalysis}
        />
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {currentPhase === 'setup' && renderSetupPhase()}
      {currentPhase === 'recording' && renderRecordingPhase()}
      {currentPhase === 'results' && renderResultsPhase()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  setupContainer: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 30,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  analysisTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  analysisTypeButton: {
    width: '48%',
    paddingVertical: 15,
    paddingHorizontal: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  selectedAnalysisType: {
    backgroundColor: '#4CAF50',
  },
  analysisTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  selectedAnalysisTypeText: {
    color: '#fff',
  },
  drillCard: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    marginRight: 10,
    width: 150,
    alignItems: 'center',
  },
  selectedDrillCard: {
    backgroundColor: '#4CAF50',
  },
  drillName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  drillDifficulty: {
    fontSize: 12,
    color: '#666',
  },
  selectedDrillText: {
    color: '#fff',
  },
  playerSelector: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  playerSelectorText: {
    fontSize: 16,
    color: '#666',
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  recordingContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  progressIndicator: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 10,
    padding: 10,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  progressText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
  resultsContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
});