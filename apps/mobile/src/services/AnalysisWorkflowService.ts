import { VideoAnalysisService, VideoAnalysisResult, AnalysisType, TechniqueMetrics, videoAnalysisService } from './VideoAnalysisService';

export interface AnalysisSession {
  id: string;
  analysisType: AnalysisType;
  playerId?: string;
  drillId?: string;
  startTime: number;
  endTime?: number;
  status: 'setup' | 'recording' | 'processing' | 'completed' | 'error';
  settings: AnalysisSettings;
}

export interface AnalysisSettings {
  duration: number; // Recording duration in seconds
  enableRealTimeFeedback: boolean;
  enableBallTracking: boolean;
  enablePoseDetection: boolean;
  quality: 'low' | 'medium' | 'high';
}

export interface Drill {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  focusAreas: string[];
  instructions: string[];
}

export interface Player {
  id: string;
  name: string;
  position?: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  strengths: string[];
  improvementAreas: string[];
}

export interface WorkflowCallbacks {
  onSessionStart?: (session: AnalysisSession) => void;
  onRecordingStart?: (session: AnalysisSession) => void;
  onRecordingProgress?: (progress: number) => void;
  onRecordingComplete?: (session: AnalysisSession) => void;
  onProcessingStart?: (session: AnalysisSession) => void;
  onProcessingComplete?: (session: AnalysisSession, result: VideoAnalysisResult) => void;
  onError?: (error: string) => void;
}

export class AnalysisWorkflowService {
  private currentSession: AnalysisSession | null = null;
  private callbacks: WorkflowCallbacks = {};
  private recordingTimer: number | null = null;

  constructor(private videoAnalysisService: VideoAnalysisService) {}

  setCallbacks(callbacks: WorkflowCallbacks): void {
    this.callbacks = callbacks;
  }

  // Pre-recording setup
  async startAnalysisSetup(
    analysisType: AnalysisType,
    player?: Player,
    drill?: Drill,
    settings?: Partial<AnalysisSettings>
  ): Promise<AnalysisSession> {
    const sessionId = `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const defaultSettings: AnalysisSettings = {
      duration: 30,
      enableRealTimeFeedback: true,
      enableBallTracking: analysisType === AnalysisType.SHOOTING || analysisType === AnalysisType.PASSING,
      enablePoseDetection: true,
      quality: 'medium',
      ...settings,
    };

    this.currentSession = {
      id: sessionId,
      analysisType,
      playerId: player?.id,
      drillId: drill?.id,
      startTime: Date.now(),
      status: 'setup',
      settings: defaultSettings,
    };

    // Set analysis type in video service
    this.videoAnalysisService.setAnalysisType(analysisType);

    this.callbacks.onSessionStart?.(this.currentSession);
    return this.currentSession;
  }

  // Start recording phase
  async startRecording(): Promise<void> {
    if (!this.currentSession || this.currentSession.status !== 'setup') {
      throw new Error('No active session or session not in setup state');
    }

    try {
      this.currentSession.status = 'recording';

      // Start video recording
      await this.videoAnalysisService.startRecording(this.currentSession.id);

      this.callbacks.onRecordingStart?.(this.currentSession);

      // Start progress tracking
      this.startProgressTracking();

    } catch (error) {
      this.currentSession.status = 'error';
      this.callbacks.onError?.(error instanceof Error ? error.message : 'Recording failed');
      throw error;
    }
  }

  // Stop recording and start processing
  async stopRecording(): Promise<VideoAnalysisResult> {
    if (!this.currentSession || this.currentSession.status !== 'recording') {
      throw new Error('No active recording session');
    }

    try {
      this.currentSession.status = 'processing';
      this.currentSession.endTime = Date.now();

      // Stop progress tracking
      this.stopProgressTracking();

      this.callbacks.onRecordingComplete?.(this.currentSession);

      // Start processing
      this.callbacks.onProcessingStart?.(this.currentSession);

      // Get analysis result
      const resultJson = await this.videoAnalysisService.stopRecording();
      const result: VideoAnalysisResult = JSON.parse(resultJson);

      this.currentSession.status = 'completed';

      this.callbacks.onProcessingComplete?.(this.currentSession, result);
      return result;

    } catch (error) {
      this.currentSession.status = 'error';
      this.callbacks.onError?.(error instanceof Error ? error.message : 'Processing failed');
      throw error;
    }
  }

  // Cancel current session
  async cancelSession(): Promise<void> {
    if (!this.currentSession) return;

    this.stopProgressTracking();

    if (this.currentSession.status === 'recording') {
      await this.videoAnalysisService.stopRecording();
    }

    this.currentSession = null;
  }

  // Get current session
  getCurrentSession(): AnalysisSession | null {
    return this.currentSession;
  }

  // Get available drills for analysis type
  getAvailableDrills(analysisType: AnalysisType): Drill[] {
    const drillLibrary: Record<AnalysisType, Drill[]> = {
      [AnalysisType.SHOOTING]: [
        {
          id: 'shooting_basic',
          name: 'Basic Shooting',
          description: 'Fundamental shooting technique',
          category: 'Shooting',
          difficulty: 'beginner',
          focusAreas: ['Power', 'Accuracy', 'Follow-through'],
          instructions: [
            'Plant your non-shooting foot beside the ball',
            'Keep your head down and eyes on the ball',
            'Follow through in the direction of the target',
          ],
        },
        {
          id: 'shooting_volley',
          name: 'Volley Shooting',
          description: 'Shooting from the air',
          category: 'Shooting',
          difficulty: 'advanced',
          focusAreas: ['Timing', 'Balance', 'Power'],
          instructions: [
            'Watch the ball carefully',
            'Time your jump with the ball drop',
            'Strike through the center of the ball',
          ],
        },
      ],
      [AnalysisType.DRIBBLING]: [
        {
          id: 'dribbling_basic',
          name: 'Basic Dribbling',
          description: 'Fundamental ball control',
          category: 'Dribbling',
          difficulty: 'beginner',
          focusAreas: ['Ball Control', 'Close Control', 'Change of Pace'],
          instructions: [
            'Keep the ball close to your feet',
            'Use both the inside and outside of your foot',
            'Keep your head up to see the field',
          ],
        },
      ],
      [AnalysisType.PASSING]: [
        {
          id: 'passing_short',
          name: 'Short Passing',
          description: 'Accurate short range passing',
          category: 'Passing',
          difficulty: 'beginner',
          focusAreas: ['Accuracy', 'Weight', 'Timing'],
          instructions: [
            'Lock your ankle for accuracy',
            'Use the inside of your foot',
            'Follow through in the direction of the pass',
          ],
        },
      ],
      [AnalysisType.DEFENSIVE]: [
        {
          id: 'defensive_positioning',
          name: 'Defensive Positioning',
          description: 'Proper defensive stance and positioning',
          category: 'Defense',
          difficulty: 'intermediate',
          focusAreas: ['Positioning', 'Balance', 'Reaction Time'],
          instructions: [
            'Stay on your toes',
            'Keep your body between the ball and opponent',
            'Watch the ball, not the player',
          ],
        },
      ],
      [AnalysisType.GOALKEEPING]: [
        {
          id: 'goalkeeping_basic',
          name: 'Basic Goalkeeping',
          description: 'Fundamental goalkeeping techniques',
          category: 'Goalkeeping',
          difficulty: 'intermediate',
          focusAreas: ['Positioning', 'Hand Position', 'Dive Technique'],
          instructions: [
            'Position yourself correctly for the shot angle',
            'Keep your hands ready and eyes on the ball',
            'Dive with proper technique',
          ],
        },
      ],
    };

    return drillLibrary[analysisType] || [];
  }

  // Get real-time feedback during recording
  getRealTimeFeedback(): string {
    if (!this.currentSession || this.currentSession.status !== 'recording') {
      return '';
    }

    const poses = this.videoAnalysisService.getPoseBuffer();
    if (poses.length < 5) return 'Getting started...';

    const recentPoses = poses.slice(-10);
    const metrics = this.calculateRealTimeMetrics(recentPoses);

    return this.generateRealTimeFeedback(metrics);
  }

  // Generate improvement suggestions based on results
  generateImprovementSuggestions(result: VideoAnalysisResult): string[] {
    const suggestions: string[] = [];
    const metrics = result.techniqueMetrics;

    // Balance suggestions
    if (metrics.balance < 0.7) {
      suggestions.push('Work on core stability and balance exercises');
    }

    // Coordination suggestions
    if (metrics.coordination < 0.7) {
      suggestions.push('Practice coordination drills to improve timing');
    }

    // Power suggestions
    if (metrics.power < 0.7) {
      suggestions.push('Focus on strength training for more power');
    }

    // Accuracy suggestions
    if (metrics.accuracy < 0.7) {
      suggestions.push('Practice target drills to improve accuracy');
    }

    // Form suggestions
    if (metrics.form < 0.7) {
      suggestions.push('Review fundamental technique with a coach');
    }

    // Analysis type specific suggestions
    switch (result.analysisType) {
      case AnalysisType.SHOOTING:
        if (metrics.power < metrics.accuracy) {
          suggestions.push('Balance power and accuracy in your shots');
        }
        break;
      case AnalysisType.DRIBBLING:
        if (metrics.coordination < 0.8) {
          suggestions.push('Practice ball control at different speeds');
        }
        break;
      case AnalysisType.PASSING:
        if (metrics.accuracy < 0.8) {
          suggestions.push('Focus on ankle lock and follow-through');
        }
        break;
    }

    return suggestions.length > 0 ? suggestions : ['Great technique! Keep practicing to maintain your level.'];
  }

  private startProgressTracking(): void {
    if (!this.currentSession) return;

    this.recordingTimer = setInterval(() => {
      const elapsed = (Date.now() - this.currentSession!.startTime) / 1000;
      const progress = Math.min((elapsed / this.currentSession!.settings.duration) * 100, 100);

      this.callbacks.onRecordingProgress?.(progress);

      if (progress >= 100) {
        this.stopRecording();
      }
    }, 100);
  }

  private stopProgressTracking(): void {
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer);
      this.recordingTimer = null;
    }
  }

  private calculateRealTimeMetrics(poses: any[]): TechniqueMetrics {
    // Simplified real-time metrics calculation
    return {
      balance: 0.7 + Math.random() * 0.2,
      coordination: 0.7 + Math.random() * 0.2,
      power: 0.7 + Math.random() * 0.2,
      accuracy: 0.7 + Math.random() * 0.2,
      form: 0.7 + Math.random() * 0.2,
    };
  }

  private generateRealTimeFeedback(metrics: TechniqueMetrics): string {
    const scores = Object.values(metrics);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    if (avgScore > 0.8) {
      return 'Excellent technique! Maintain your form.';
    } else if (avgScore > 0.6) {
      return 'Good form. Focus on consistency.';
    } else {
      return 'Adjust your technique for better results.';
    }
  }
}

export const analysisWorkflowService = new AnalysisWorkflowService(videoAnalysisService);