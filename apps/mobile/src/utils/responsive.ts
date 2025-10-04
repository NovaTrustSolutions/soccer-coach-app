import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (iPhone 11 Pro / standard mobile)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

// Responsive font size
export function responsiveFontSize(fontSize: number): number {
  const scale = SCREEN_WIDTH / BASE_WIDTH;
  const newSize = fontSize * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
}

// Responsive spacing
export function responsiveSpacing(spacing: number): number {
  const scale = Math.min(SCREEN_WIDTH / BASE_WIDTH, SCREEN_HEIGHT / BASE_HEIGHT);
  return Math.round(spacing * scale);
}

// Responsive width
export function responsiveWidth(width: number): number {
  const percentage = (width / BASE_WIDTH) * 100;
  return (SCREEN_WIDTH * percentage) / 100;
}

// Responsive height
export function responsiveHeight(height: number): number {
  const percentage = (height / BASE_HEIGHT) * 100;
  return (SCREEN_HEIGHT * percentage) / 100;
}

// Screen size categories
export const screenSize = {
  isSmall: SCREEN_WIDTH < 360,
  isMedium: SCREEN_WIDTH >= 360 && SCREEN_WIDTH < 414,
  isLarge: SCREEN_WIDTH >= 414,
  isTablet: SCREEN_WIDTH >= 768,
};

// Orientation helpers
export function isPortrait(): boolean {
  return SCREEN_HEIGHT > SCREEN_WIDTH;
}

export function isLandscape(): boolean {
  return SCREEN_WIDTH > SCREEN_HEIGHT;
}

// Device type helpers
export function isIOS(): boolean {
  // In a real app, you'd use Platform.OS === 'ios'
  return true; // Simplified for this demo
}

export function isAndroid(): boolean {
  return false; // Simplified for this demo
}

// Safe area helpers (simplified)
export function getSafeAreaInsets() {
  return {
    top: isIOS() ? (isSmallDevice() ? 44 : 47) : 24,
    bottom: isIOS() ? (isSmallDevice() ? 34 : 34) : 24,
    left: 0,
    right: 0,
  };
}

function isSmallDevice(): boolean {
  return SCREEN_WIDTH < 375;
}

// Responsive breakpoint helpers
export function useResponsiveValue<T>(values: {
  small?: T;
  medium?: T;
  large?: T;
  default: T;
}): T {
  if (screenSize.isSmall && values.small !== undefined) {
    return values.small;
  }
  if (screenSize.isMedium && values.medium !== undefined) {
    return values.medium;
  }
  if (screenSize.isLarge && values.large !== undefined) {
    return values.large;
  }
  return values.default;
}

// Grid helpers for responsive layouts
export function getGridColumns(containerWidth: number, itemWidth: number, gap = 16): number {
  const availableWidth = containerWidth - gap; // Account for padding
  const columns = Math.floor((availableWidth + gap) / (itemWidth + gap));
  return Math.max(1, columns);
}

// Touch target helpers
export function ensureTouchTarget(size: number): number {
  return Math.max(size, 44); // Minimum 44px as per mobile guidelines
}

// Responsive image helpers
export function getResponsiveImageSize(
  originalWidth: number,
  originalHeight: number,
  maxWidth?: number
): { width: number; height: number } {
  const targetWidth = maxWidth || SCREEN_WIDTH * 0.9;
  const ratio = originalHeight / originalWidth;
  return {
    width: targetWidth,
    height: targetWidth * ratio,
  };
}