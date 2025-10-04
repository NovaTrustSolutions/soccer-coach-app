import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
  variant?: 'spinner' | 'skeleton' | 'pulse';
  style?: any;
}

export function LoadingState({
  message = 'Loading...',
  size = 'large',
  variant = 'spinner',
  style,
}: LoadingStateProps) {
  const { theme } = useTheme();

  if (variant === 'skeleton') {
    return (
      <View style={style}>
        {/* Skeleton loading animation */}
        <View
          style={{
            height: 20,
            backgroundColor: theme.colors.surfaceDark,
            borderRadius: 4,
            marginBottom: theme.spacing.sm,
          }}
        />
        <View
          style={{
            height: 20,
            backgroundColor: theme.colors.surfaceDark,
            borderRadius: 4,
            width: '80%',
            marginBottom: theme.spacing.sm,
          }}
        />
        <View
          style={{
            height: 20,
            backgroundColor: theme.colors.surfaceDark,
            borderRadius: 4,
            width: '60%',
          }}
        />
      </View>
    );
  }

  if (variant === 'pulse') {
    return (
      <View style={[{ alignItems: 'center', justifyContent: 'center' }, style]}>
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: theme.colors.primary,
            marginBottom: theme.spacing.md,
          }}
        />
        <Text
          style={{
            fontSize: theme.typography.fontSize.md,
            color: theme.colors.textSecondary,
          }}
        >
          {message}
        </Text>
      </View>
    );
  }

  // Default spinner variant
  return (
    <View style={[{ alignItems: 'center', justifyContent: 'center', padding: theme.spacing.xl }, style]}>
      <ActivityIndicator size={size} color={theme.colors.primary} />
      {message && (
        <Text
          style={{
            fontSize: theme.typography.fontSize.md,
            color: theme.colors.textSecondary,
            marginTop: theme.spacing.md,
            textAlign: 'center',
          }}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

// Skeleton card component for loading states
export function SkeletonCard({ lines = 3, style }: { lines?: number; style?: any }) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          padding: theme.spacing.md,
          borderRadius: theme.borderRadius.lg,
          marginVertical: theme.spacing.xs,
        },
        style,
      ]}
    >
      {Array.from({ length: lines }).map((_, index) => (
        <View
          key={index}
          style={{
            height: 16,
            backgroundColor: theme.colors.surfaceDark,
            borderRadius: 4,
            marginBottom: index < lines - 1 ? theme.spacing.sm : 0,
            width: index === lines - 1 ? '70%' : '100%',
          }}
        />
      ))}
    </View>
  );
}

// Loading overlay for screens
export function LoadingOverlay({
  visible,
  message = 'Loading...',
  style,
}: {
  visible: boolean;
  message?: string;
  style?: any;
}) {
  const { theme } = useTheme();

  if (!visible) return null;

  return (
    <View
      style={[
        {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.3)',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        },
        style,
      ]}
    >
      <View
        style={{
          backgroundColor: theme.colors.surface,
          padding: theme.spacing.xl,
          borderRadius: theme.borderRadius.lg,
          alignItems: 'center',
          minWidth: 120,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text
          style={{
            fontSize: theme.typography.fontSize.md,
            color: theme.colors.text,
            marginTop: theme.spacing.md,
          }}
        >
          {message}
        </Text>
      </View>
    </View>
  );
}