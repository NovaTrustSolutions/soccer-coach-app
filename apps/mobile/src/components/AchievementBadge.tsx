import React from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  xpReward: number;
  unlockedAt?: Date;
  progress?: {
    current: number;
    target: number;
  };
}

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  onPress?: (achievement: Achievement) => void;
  style?: any;
  isNew?: boolean;
}

export function AchievementBadge({
  achievement,
  size = 'md',
  showProgress = false,
  onPress,
  style,
  isNew = false,
}: AchievementBadgeProps) {
  const { theme } = useTheme();
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isNew) {
      // Bounce animation for new achievements
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.2,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isNew, scaleAnim]);

  const sizeStyles = {
    sm: {
      width: 60,
      height: 60,
      borderRadius: 30,
    },
    md: {
      width: 80,
      height: 80,
      borderRadius: 40,
    },
    lg: {
      width: 100,
      height: 100,
      borderRadius: 50,
    },
  };

  const getRarityStyles = (rarity: string) => {
    const rarityConfig = {
      common: {
        backgroundColor: theme.colors.surfaceDark,
        borderColor: theme.colors.border,
        glowColor: 'transparent',
      },
      rare: {
        backgroundColor: theme.colors.info,
        borderColor: theme.colors.info,
        glowColor: theme.colors.info,
      },
      epic: {
        backgroundColor: theme.colors.secondary,
        borderColor: theme.colors.secondary,
        glowColor: theme.colors.secondary,
      },
      legendary: {
        backgroundColor: theme.colors.warning,
        borderColor: theme.colors.warning,
        glowColor: theme.colors.warning,
      },
    };

    return rarityConfig[rarity] || rarityConfig.common;
  };

  const rarityStyles = getRarityStyles(achievement.rarity as any);

  const progressPercentage = achievement.progress
    ? (achievement.progress.current / achievement.progress.target) * 100
    : 0;

  const isUnlocked = !!achievement.unlockedAt;
  const isInProgress = achievement.progress && !isUnlocked;

  const BadgeContent = () => (
    <Animated.View
      style={[
        {
          transform: [{ scale: scaleAnim }],
          ...sizeStyles[size],
          ...rarityStyles,
          borderWidth: 3,
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          shadowColor: rarityStyles.glowColor,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.5,
          shadowRadius: 10,
          elevation: 8,
        },
        style,
      ]}
    >
      {/* Achievement Icon */}
      <Text style={{ fontSize: size === 'sm' ? 24 : size === 'md' ? 32 : 40 }}>
        {achievement.icon}
      </Text>

      {/* Lock overlay for locked achievements */}
      {!isUnlocked && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            borderRadius: sizeStyles[size].borderRadius,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: 'white', fontSize: 16 }}>🔒</Text>
        </View>
      )}

      {/* New indicator */}
      {isNew && (
        <View
          style={{
            position: 'absolute',
            top: -4,
            right: -4,
            backgroundColor: theme.colors.error,
            borderRadius: 10,
            width: 20,
            height: 20,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>
            !
          </Text>
        </View>
      )}

      {/* Progress indicator */}
      {isInProgress && showProgress && (
        <View
          style={{
            position: 'absolute',
            bottom: -8,
            left: '25%',
            right: '25%',
            height: 4,
            backgroundColor: theme.colors.surfaceDark,
            borderRadius: 2,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              height: '100%',
              width: `${Math.min(progressPercentage, 100)}%`,
              backgroundColor: rarityStyles.borderColor,
              borderRadius: 2,
            }}
          />
        </View>
      )}
    </Animated.View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={() => onPress(achievement)}
        activeOpacity={0.8}
        style={{ position: 'relative' }}
      >
        <BadgeContent />
      </TouchableOpacity>
    );
  }

  return <BadgeContent />;
}

// Achievement Grid component for displaying multiple badges
export function AchievementGrid({
  achievements,
  onAchievementPress,
  columns = 3,
  style,
}: {
  achievements: Achievement[];
  onAchievementPress?: (achievement: Achievement) => void;
  columns?: number;
  style?: any;
}) {
  const { theme } = useTheme();

  const rows = [];
  for (let i = 0; i < achievements.length; i += columns) {
    rows.push(achievements.slice(i, i + columns));
  }

  return (
    <View style={style}>
      {rows.map((row, rowIndex) => (
        <View
          key={rowIndex}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            marginBottom: theme.spacing.md,
          }}
        >
          {row.map((achievement) => (
            <AchievementBadge
              key={achievement.id}
              achievement={achievement}
              onPress={onAchievementPress}
              style={{ marginHorizontal: theme.spacing.xs }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

// Achievement Toast component for showing newly unlocked achievements
export function AchievementToast({
  achievement,
  onClose,
  visible,
}: {
  achievement: Achievement;
  onClose: () => void;
  visible: boolean;
}) {
  const { theme } = useTheme();

  if (!visible) return null;

  return (
    <View
      style={{
        position: 'absolute',
        top: 50,
        left: theme.spacing.md,
        right: theme.spacing.md,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        ...theme.shadows.lg,
        borderLeftWidth: 4,
        borderLeftColor: theme.colors.success,
      }}
    >
      <AchievementBadge achievement={achievement} size="sm" />
      <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
        <Text
          style={{
            fontSize: theme.typography.fontSize.md,
            fontWeight: 'bold',
            color: theme.colors.text,
            marginBottom: 2,
          }}
        >
          Achievement Unlocked!
        </Text>
        <Text
          style={{
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.textSecondary,
            marginBottom: 2,
          }}
        >
          {achievement.title}
        </Text>
        <Text
          style={{
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.success,
            fontWeight: 'semibold',
          }}
        >
          +{achievement.xpReward} XP
        </Text>
      </View>
      <TouchableOpacity onPress={onClose}>
        <Text style={{ fontSize: 18 }}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}