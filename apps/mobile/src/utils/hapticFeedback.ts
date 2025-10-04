import { Platform, Vibration } from 'react-native';

// Haptic feedback utility for mobile interactions
export class HapticFeedback {
  private static instance: HapticFeedback;

  static getInstance(): HapticFeedback {
    if (!HapticFeedback.instance) {
      HapticFeedback.instance = new HapticFeedback();
    }
    return HapticFeedback.instance;
  }

  // Light impact for subtle feedback
  light(): void {
    if (Platform.OS === 'ios') {
      // In a real app, you'd use react-native-haptic-feedback
      // For now, we'll use vibration as a fallback
      Vibration.vibrate(50);
    }
  }

  // Medium impact for button presses
  medium(): void {
    if (Platform.OS === 'ios') {
      Vibration.vibrate(100);
    }
  }

  // Heavy impact for important actions
  heavy(): void {
    if (Platform.OS === 'ios') {
      Vibration.vibrate(150);
    }
  }

  // Success feedback
  success(): void {
    if (Platform.OS === 'ios') {
      // Pattern: wait 100ms, vibrate 100ms, wait 100ms, vibrate 200ms
      Vibration.vibrate([100, 100, 100, 200]);
    }
  }

  // Error feedback
  error(): void {
    if (Platform.OS === 'ios') {
      // Pattern: vibrate 200ms three times with 100ms pauses
      Vibration.vibrate([200, 100, 200, 100, 200]);
    }
  }

  // Warning feedback
  warning(): void {
    if (Platform.OS === 'ios') {
      // Pattern: vibrate 150ms twice with 200ms pause
      Vibration.vibrate([150, 200, 150]);
    }
  }

  // Custom pattern
  custom(pattern: number[]): void {
    Vibration.vibrate(pattern);
  }
}

// Export singleton instance
export const haptic = HapticFeedback.getInstance();

// Predefined haptic feedback types for common interactions
export const hapticTypes = {
  buttonPress: () => haptic.light(),
  cardPress: () => haptic.light(),
  success: () => haptic.success(),
  error: () => haptic.error(),
  warning: () => haptic.warning(),
  levelUp: () => haptic.medium(),
  achievement: () => haptic.success(),
  pullToRefresh: () => haptic.light(),
  tabSwitch: () => haptic.light(),
  modalOpen: () => haptic.medium(),
  modalClose: () => haptic.light(),
};