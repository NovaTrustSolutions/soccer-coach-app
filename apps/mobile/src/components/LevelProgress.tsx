import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface LevelProgressProps {
  currentLevel: number;
  currentXP: number;
  xpToNextLevel: number;
  variant?: 'default' | 'compact' | 'detailed';
  showLevel?: boolean;
  showXP?: boolean;
  animated?: boolean;
  style?: any;
}

export function LevelProgress({
  currentLevel,
  currentXP,
  xpToNextLevel,
  variant = 'default',
  showLevel = true,
  showXP = true,
  style,
}: LevelProgressProps) {
  const { theme } = useTheme();

  const progressPercentage = (currentXP / xpToNextLevel) * 100;

  const getLevelColor = (level: number) => {
    if (level >= 10) return theme.colors.error; // Expert
    if (level >= 7) return theme.colors.warning; // Advanced
    if (level >= 4) return theme.colors.info; // Intermediate
    return theme.colors.success; // Beginner
  };

  if (variant === 'compact') {
    return (
      <View style={[{ alignItems: 'center' }, style]}>
        {showLevel && (
          <Text
            style={{
              fontSize: theme.typography.fontSize.lg,
              fontWeight: 'bold',
              color: getLevelColor(currentLevel),
              marginBottom: 4,
            }}
          >
            Level {currentLevel}
          </Text>
        )}
        <View
          style={{
            height: 6,
            backgroundColor: theme.colors.surfaceDark,
            borderRadius: 3,
            overflow: 'hidden',
            width: '100%',
          }}
        >
          <View
            style={{
              height: '100%',
              width: `${Math.min(progressPercentage, 100)}%`,
              backgroundColor: getLevelColor(currentLevel),
              borderRadius: 3,
            }}
          />
        </View>
        {showXP && (
          <Text
            style={{
              fontSize: theme.typography.fontSize.xs,
              color: theme.colors.textSecondary,
              marginTop: 2,
            }}
          >
            {currentXP} / {xpToNextLevel} XP
          </Text>
        )}
      </View>
    );
  }

  if (variant === 'detailed') {
    return (
      <View
        style={[
          {
            backgroundColor: theme.colors.surface,
            padding: theme.spacing.md,
            borderRadius: theme.borderRadius.lg,
            ...theme.shadows.sm,
          },
          style,
        ]}
      >
        <View style={{ alignItems: 'center', marginBottom: theme.spacing.md }}>
          <Text
            style={{
              fontSize: theme.typography.fontSize.xl,
              fontWeight: 'bold',
              color: getLevelColor(currentLevel),
              marginBottom: theme.spacing.xs,
            }}
          >
            Level {currentLevel}
          </Text>
          <Text
            style={{
              fontSize: theme.typography.fontSize.sm,
              color: theme.colors.textSecondary,
            }}
          >
            {xpToNextLevel - currentXP} XP to next level
          </Text>
        </View>

        <View style={{ marginBottom: theme.spacing.md }}>
          <View
            style={{
              height: 12,
              backgroundColor: theme.colors.surfaceDark,
              borderRadius: 6,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                height: '100%',
                width: `${Math.min(progressPercentage, 100)}%`,
                backgroundColor: getLevelColor(currentLevel),
                borderRadius: 6,
              }}
            />
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text
            style={{
              fontSize: theme.typography.fontSize.sm,
              color: theme.colors.textSecondary,
            }}
          >
            Progress
          </Text>
          <Text
            style={{
              fontSize: theme.typography.fontSize.sm,
              fontWeight: 'semibold',
              color: theme.colors.text,
            }}
          >
            {Math.round(progressPercentage)}%
          </Text>
        </View>
      </View>
    );
  }

  // Default variant
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>
      {showLevel && (
        <View
          style={{
            backgroundColor: getLevelColor(currentLevel),
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            borderRadius: theme.borderRadius.round,
            marginRight: theme.spacing.md,
          }}
        >
          <Text
            style={{
              fontSize: theme.typography.fontSize.md,
              fontWeight: 'bold',
              color: 'white',
            }}
          >
            {currentLevel}
          </Text>
        </View>
      )}

      <View style={{ flex: 1 }}>
        <View
          style={{
            height: 8,
            backgroundColor: theme.colors.surfaceDark,
            borderRadius: 4,
            overflow: 'hidden',
            marginBottom: 4,
          }}
        >
          <View
            style={{
              height: '100%',
              width: `${Math.min(progressPercentage, 100)}%`,
              backgroundColor: getLevelColor(currentLevel),
              borderRadius: 4,
            }}
          />
        </View>

        {showXP && (
          <Text
            style={{
              fontSize: theme.typography.fontSize.sm,
              color: theme.colors.textSecondary,
            }}
          >
            {currentXP} / {xpToNextLevel} XP
          </Text>
        )}
      </View>
    </View>
  );
}

// XP Badge component for showing XP gains
export function XPBadge({ amount, style }: { amount: number; style?: any }) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.success,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: 2,
          borderRadius: theme.borderRadius.sm,
          position: 'absolute',
          top: -8,
          right: -8,
          minWidth: 24,
          alignItems: 'center',
        },
        style,
      ]}
    >
      <Text
        style={{
          fontSize: theme.typography.fontSize.xs,
          fontWeight: 'bold',
          color: 'white',
        }}
      >
        +{amount}
      </Text>
    </View>
  );
}