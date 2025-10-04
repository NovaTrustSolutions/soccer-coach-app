// Theme exports
export { soccerTheme } from './theme/soccer-theme';
export type { SoccerTheme } from './theme/soccer-theme';

// Web components
export { Button as WebButton } from './components/web/Button';

// Mobile components (placeholder for now)
export const MobileButton = null;

// Shared types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  testID?: string;
}

// Re-export commonly used types
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';