import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Card } from './Card';
import { useTheme } from '../theme/ThemeProvider';

export interface Drill {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: number; // in minutes
  players: string; // e.g., "2-4 players"
  equipment: string[];
  instructions: string[];
  tips?: string[];
  tags: string[];
}

interface DrillCardProps {
  drill: Drill;
  onPress?: (drill: Drill) => void;
  onFavorite?: (drill: Drill) => void;
  isFavorite?: boolean;
  variant?: 'default' | 'compact' | 'detailed';
  showDetails?: boolean;
}

export function DrillCard({
  drill,
  onPress,
  onFavorite,
  isFavorite = false,
  variant = 'default',
  showDetails = false,
}: DrillCardProps) {
  const { theme } = useTheme();

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      'Beginner': theme.colors.success,
      'Intermediate': theme.colors.warning,
      'Advanced': theme.colors.error,
    };
    return colors[difficulty] || theme.colors.primary;
  };

  const getDifficultyIcon = (difficulty: string) => {
    const icons = {
      'Beginner': '🟢',
      'Intermediate': '🟡',
      'Advanced': '🔴',
    };
    return icons[difficulty] || '⚪';
  };

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        onPress={() => onPress?.(drill)}
        activeOpacity={0.7}
        style={{
          backgroundColor: theme.colors.surface,
          padding: theme.spacing.md,
          marginVertical: theme.spacing.xs,
          marginHorizontal: theme.spacing.sm,
          borderRadius: theme.borderRadius.md,
          ...theme.shadows.sm,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: theme.typography.fontSize.md,
                fontWeight: theme.typography.fontWeight.semibold,
                color: theme.colors.text,
                marginBottom: 4,
              }}
            >
              {drill.title}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: getDifficultyColor(drill.difficulty),
                  marginRight: theme.spacing.md,
                }}
              >
                {getDifficultyIcon(drill.difficulty)} {drill.difficulty}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                {drill.duration}min • {drill.category}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onFavorite?.(drill);
            }}
            style={{ padding: theme.spacing.sm }}
          >
            <Text style={{ fontSize: 20 }}>
              {isFavorite ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <Card
      onPress={() => onPress?.(drill)}
      padding="md"
      style={{ marginVertical: theme.spacing.xs }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        {/* Drill Icon/Category */}
        <View
          style={{
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: theme.colors.primaryLight,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: theme.spacing.md,
          }}
        >
          <Text style={{ fontSize: 24 }}>⚽</Text>
        </View>

        {/* Drill Content */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: theme.spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.lg,
                  fontWeight: theme.typography.fontWeight.semibold,
                  color: theme.colors.text,
                  marginBottom: 4,
                }}
              >
                {drill.title}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.sm,
                }}
              >
                {drill.description}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => onFavorite?.(drill)}
              style={{ padding: theme.spacing.sm }}
            >
              <Text style={{ fontSize: 20 }}>
                {isFavorite ? '❤️' : '🤍'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Drill Meta */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.md }}>
            <View
              style={{
                backgroundColor: getDifficultyColor(drill.difficulty),
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: 2,
                borderRadius: theme.borderRadius.sm,
                marginRight: theme.spacing.md,
              }}
            >
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: 'white',
                  fontWeight: 'bold',
                }}
              >
                {getDifficultyIcon(drill.difficulty)} {drill.difficulty}
              </Text>
            </View>

            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.textSecondary,
                marginRight: theme.spacing.md,
              }}
            >
              ⏱️ {drill.duration}min
            </Text>

            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.textSecondary,
                marginRight: theme.spacing.md,
              }}
            >
              👥 {drill.players}
            </Text>

            <View
              style={{
                backgroundColor: theme.colors.secondaryLight,
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: 2,
                borderRadius: theme.borderRadius.sm,
              }}
            >
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: theme.colors.secondaryDark,
                  fontWeight: 'bold',
                }}
              >
                {drill.category}
              </Text>
            </View>
          </View>

          {/* Equipment */}
          {drill.equipment.length > 0 && (
            <View style={{ marginBottom: theme.spacing.md }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  fontWeight: 'semibold',
                  color: theme.colors.text,
                  marginBottom: theme.spacing.xs,
                }}
              >
                Equipment:
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                {drill.equipment.join(', ')}
              </Text>
            </View>
          )}

          {/* Tags */}
          {drill.tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {drill.tags.map((tag, index) => (
                <View
                  key={index}
                  style={{
                    backgroundColor: theme.colors.surfaceDark,
                    paddingHorizontal: theme.spacing.sm,
                    paddingVertical: 2,
                    borderRadius: theme.borderRadius.sm,
                    marginRight: theme.spacing.xs,
                    marginBottom: theme.spacing.xs,
                  }}
                >
                  <Text
                    style={{
                      fontSize: theme.typography.fontSize.xs,
                      color: theme.colors.textSecondary,
                    }}
                  >
                    #{tag}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Detailed Instructions */}
          {showDetails && drill.instructions.length > 0 && (
            <View style={{ marginTop: theme.spacing.md }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  fontWeight: 'semibold',
                  color: theme.colors.text,
                  marginBottom: theme.spacing.sm,
                }}
              >
                Instructions:
              </Text>
              {drill.instructions.map((instruction, index) => (
                <Text
                  key={index}
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.textSecondary,
                    marginBottom: theme.spacing.xs,
                  }}
                >
                  {index + 1}. {instruction}
                </Text>
              ))}
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}