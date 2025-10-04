import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Card } from './Card';
import { useTheme } from '../theme/ThemeProvider';

export interface Player {
  id: string;
  name: string;
  position: string;
  level: number;
  xp: number;
  avatar?: string;
  isActive: boolean;
  stats?: {
    goals: number;
    assists: number;
    gamesPlayed: number;
  };
}

interface PlayerCardProps {
  player: Player;
  onPress?: (player: Player) => void;
  onEdit?: (player: Player) => void;
  onRemove?: (player: Player) => void;
  showStats?: boolean;
  variant?: 'default' | 'compact' | 'detailed';
}

export function PlayerCard({
  player,
  onPress,
  onEdit,
  onRemove,
  showStats = false,
  variant = 'default',
}: PlayerCardProps) {
  const { theme } = useTheme();

  const handleRemove = () => {
    Alert.alert(
      'Remove Player',
      `Are you sure you want to remove ${player.name} from the team?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => onRemove?.(player) },
      ]
    );
  };

  const getPositionColor = (position: string) => {
    const colors: Record<string, string> = {
      'Goalkeeper': theme.colors.warning,
      'Defender': theme.colors.info,
      'Midfielder': theme.colors.secondary,
      'Forward': theme.colors.success,
    };
    return colors[position] || theme.colors.primary;
  };

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        onPress={() => onPress?.(player)}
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
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: getPositionColor(player.position),
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: theme.spacing.md,
            }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              {player.name.charAt(0)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: theme.typography.fontSize.md,
                fontWeight: theme.typography.fontWeight.semibold,
                color: theme.colors.text,
              }}
            >
              {player.name}
            </Text>
            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.textSecondary,
              }}
            >
              Level {player.level} • {player.position}
            </Text>
          </View>
          {!player.isActive && (
            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.error,
              }}
            >
              Inactive
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <Card
      onPress={() => onPress?.(player)}
      padding="md"
      style={{ marginVertical: theme.spacing.xs }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {/* Avatar */}
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: getPositionColor(player.position),
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: theme.spacing.md,
          }}
        >
          <Text
            style={{
              fontSize: theme.typography.fontSize.xl,
              fontWeight: 'bold',
              color: 'white',
            }}
          >
            {player.avatar || player.name.charAt(0)}
          </Text>
        </View>

        {/* Player Info */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <Text
              style={{
                fontSize: theme.typography.fontSize.lg,
                fontWeight: theme.typography.fontWeight.semibold,
                color: theme.colors.text,
                flex: 1,
              }}
            >
              {player.name}
            </Text>
            <View
              style={{
                backgroundColor: getPositionColor(player.position),
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: 2,
                borderRadius: theme.borderRadius.sm,
              }}
            >
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: 'white',
                  fontWeight: 'bold',
                }}
              >
                {player.position}
              </Text>
            </View>
          </View>

          <Text
            style={{
              fontSize: theme.typography.fontSize.md,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}
          >
            🌟 Level {player.level} • {player.xp} XP
          </Text>

          {!player.isActive && (
            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.error,
                marginBottom: theme.spacing.xs,
              }}
            >
              ⚠️ Inactive Player
            </Text>
          )}

          {/* Stats */}
          {showStats && player.stats && (
            <View style={{ flexDirection: 'row', marginTop: theme.spacing.sm }}>
              <View style={{ alignItems: 'center', marginRight: theme.spacing.lg }}>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.lg,
                    fontWeight: 'bold',
                    color: theme.colors.success,
                  }}
                >
                  {player.stats.goals}
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xs,
                    color: theme.colors.textSecondary,
                  }}
                >
                  Goals
                </Text>
              </View>
              <View style={{ alignItems: 'center', marginRight: theme.spacing.lg }}>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.lg,
                    fontWeight: 'bold',
                    color: theme.colors.info,
                  }}
                >
                  {player.stats.assists}
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xs,
                    color: theme.colors.textSecondary,
                  }}
                >
                  Assists
                </Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.lg,
                    fontWeight: 'bold',
                    color: theme.colors.primary,
                  }}
                >
                  {player.stats.gamesPlayed}
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xs,
                    color: theme.colors.textSecondary,
                  }}
                >
                  Games
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Actions */}
        {(onEdit || onRemove) && (
          <View style={{ flexDirection: 'row' }}>
            {onEdit && (
              <TouchableOpacity
                style={{
                  padding: theme.spacing.sm,
                  marginRight: theme.spacing.xs,
                }}
                onPress={() => onEdit(player)}
              >
                <Text style={{ color: theme.colors.primary }}>✏️</Text>
              </TouchableOpacity>
            )}
            {onRemove && (
              <TouchableOpacity
                style={{ padding: theme.spacing.sm }}
                onPress={handleRemove}
              >
                <Text style={{ color: theme.colors.error }}>🗑️</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </Card>
  );
}