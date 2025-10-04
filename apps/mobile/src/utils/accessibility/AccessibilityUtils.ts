import { AccessibilityInfo, Platform } from 'react-native';

export interface AccessibilityConfig {
  reduceMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  screenReaderEnabled: boolean;
}

export class AccessibilityUtils {
  private static instance: AccessibilityUtils;
  private config: AccessibilityConfig;
  private listeners: Array<() => void> = [];

  constructor() {
    this.config = {
      reduceMotion: false,
      highContrast: false,
      largeText: false,
      screenReaderEnabled: false,
    };
    this.initializeAccessibilityFeatures();
  }

  static getInstance(): AccessibilityUtils {
    if (!AccessibilityUtils.instance) {
      AccessibilityUtils.instance = new AccessibilityUtils();
    }
    return AccessibilityUtils.instance;
  }

  private async initializeAccessibilityFeatures(): Promise<void> {
    try {
      // Get initial accessibility settings
      const [
        reduceMotion,
        highContrast,
        largeText,
        screenReaderEnabled,
      ] = await Promise.all([
        this.getReduceMotion(),
        this.getHighContrast(),
        this.getLargeText(),
        this.isScreenReaderEnabled(),
      ]);

      this.config = {
        reduceMotion,
        highContrast,
        largeText,
        screenReaderEnabled,
      };

      // Listen for accessibility setting changes
      this.setupAccessibilityListeners();
    } catch (error) {
      console.warn('Failed to initialize accessibility features:', error);
    }
  }

  private async getReduceMotion(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        // iOS doesn't have a direct API, but we can check for motion preferences
        return false; // Default to false, would need native module for actual detection
      } else if (Platform.OS === 'android') {
        // Android accessibility settings would require native module
        return false;
      }
      return false;
    } catch {
      return false;
    }
  }

  private async getHighContrast(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        return false; // Would need native module
      } else if (Platform.OS === 'android') {
        return false; // Would need native module
      }
      return false;
    } catch {
      return false;
    }
  }

  private async getLargeText(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        return false; // Would need native module
      } else if (Platform.OS === 'android') {
        return false; // Would need native module
      }
      return false;
    } catch {
      return false;
    }
  }

  private async isScreenReaderEnabled(): Promise<boolean> {
    try {
      return await AccessibilityInfo.isScreenReaderEnabled();
    } catch {
      return false;
    }
  }

  private setupAccessibilityListeners(): void {
    try {
      // Listen for screen reader changes
      AccessibilityInfo.addEventListener(
        'screenReaderChanged',
        (isEnabled) => {
          this.config.screenReaderEnabled = isEnabled;
          this.notifyListeners();
        }
      );

      // Platform-specific listeners would be added here
      if (Platform.OS === 'ios') {
        // iOS-specific accessibility listeners
      } else if (Platform.OS === 'android') {
        // Android-specific accessibility listeners
      }
    } catch (error) {
      console.warn('Failed to setup accessibility listeners:', error);
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener());
  }

  // Public API
  getAccessibilityConfig(): AccessibilityConfig {
    return { ...this.config };
  }

  isReduceMotionEnabled(): boolean {
    return this.config.reduceMotion;
  }

  isHighContrastEnabled(): boolean {
    return this.config.highContrast;
  }

  isLargeTextEnabled(): boolean {
    return this.config.largeText;
  }

  isScreenReaderEnabled(): boolean {
    return this.config.screenReaderEnabled;
  }

  // Accessibility helpers for components
  getAccessibleTextProps(text: string, options: {
    size?: 'small' | 'medium' | 'large';
    weight?: 'normal' | 'bold';
    role?: 'header' | 'label' | 'text';
  } = {}): {
    accessibilityLabel: string;
    accessibilityHint?: string;
    accessibilityRole?: 'header' | 'label' | 'text' | 'button' | 'link';
    allowFontScaling: boolean;
  } {
    const { size = 'medium', weight = 'normal', role = 'text' } = options;

    return {
      accessibilityLabel: text,
      accessibilityRole: role,
      allowFontScaling: true, // Always allow font scaling for accessibility
    };
  }

  getAccessibleButtonProps(
    label: string,
    hint?: string
  ): {
    accessibilityLabel: string;
    accessibilityHint?: string;
    accessibilityRole: 'button';
    accessibilityState: { disabled?: boolean };
  } {
    return {
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityRole: 'button',
      accessibilityState: {},
    };
  }

  getAccessibleImageProps(
    label: string,
    hint?: string
  ): {
    accessibilityLabel: string;
    accessibilityHint?: string;
    accessibilityRole: 'image';
  } {
    return {
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityRole: 'image',
    };
  }

  // Focus management helpers
  announceToScreenReader(message: string): void {
    try {
      if (this.config.screenReaderEnabled) {
        // In a real implementation, you would use a screen reader announcement API
        console.log('Screen reader announcement:', message);
      }
    } catch (error) {
      console.warn('Failed to announce to screen reader:', error);
    }
  }

  // Color contrast helpers
  getHighContrastColors(): {
    background: string;
    surface: string;
    primary: string;
    text: string;
    textSecondary: string;
    border: string;
  } {
    return {
      background: '#000000',
      surface: '#1a1a1a',
      primary: '#ffffff',
      text: '#ffffff',
      textSecondary: '#cccccc',
      border: '#666666',
    };
  }

  // Font size helpers
  getAccessibleFontSize(baseSize: number): number {
    if (this.config.largeText) {
      // Increase font size for large text setting
      return baseSize * 1.2;
    }
    return baseSize;
  }

  // Motion helpers
  getAnimationConfig(): {
    duration: number;
    useNativeDriver: boolean;
    reduceMotion: boolean;
  } {
    return {
      duration: this.config.reduceMotion ? 0 : 300,
      useNativeDriver: true,
      reduceMotion: this.config.reduceMotion,
    };
  }

  // Subscription for config changes
  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }
}