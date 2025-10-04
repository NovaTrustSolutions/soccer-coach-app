import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Card } from './Card';
import { useTheme } from '../theme/ThemeProvider';

export interface StatItem {
  label: string;
  value: string | number;
  change?: {
    value: number;
    label: string;
  };
  icon?: string;
  color?: string;
}

interface StatsCardProps {
  title?: string;
  stats: StatItem[];
  variant?: 'default' | 'compact' | 'grid';
  columns?: number;
  onStatPress?: (stat: StatItem) => void;
  style?: any;
}

export function StatsCard({
  title,
  stats,
  variant = 'default',
  columns = 2,
  onStatPress,
  style,
}: StatsCardProps) {
  const { theme } = useTheme();

  if (variant === 'compact') {
    return (
      <Card padding="md" style={style}>
        {title && (
          <Text
            style={{
              fontSize: theme.typography.fontSize.lg,
              fontWeight: 'semibold',
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}
          >
            {title}
          </Text>
        )}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {stats.map((stat, index) => (
            <View
              key={index}
              style={{
                width: `${100 / columns}%`,
                padding: theme.spacing.xs,
              }}
            >
              <View style={{ alignItems: 'center' }}>
                {stat.icon && (
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>
                    {stat.icon}
                  </Text>
                )}
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xl,
                    fontWeight: 'bold',
                    color: stat.color || theme.colors.primary,
                    marginBottom: 2,
                  }}
                >
                  {stat.value}
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.textSecondary,
                    textAlign: 'center',
                  }}
                >
                  {stat.label}
                </Text>
                {stat.change && (
                  <Text
                    style={{
                      fontSize: theme.typography.fontSize.xs,
                      color: stat.change.value >= 0 ? theme.colors.success : theme.colors.error,
                      marginTop: 2,
                    }}
                  >
                    {stat.change.value >= 0 ? '↗' : '↘'} {Math.abs(stat.change.value)}% {stat.change.label}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>
      </Card>
    );
  }

  if (variant === 'grid') {
    return (
      <Card padding="md" style={style}>
        {title && (
          <Text
            style={{
              fontSize: theme.typography.fontSize.lg,
              fontWeight: 'semibold',
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}
          >
            {title}
          </Text>
        )}

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
          }}
        >
          {stats.map((stat, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => onStatPress?.(stat)}
              activeOpacity={0.7}
              style={{
                backgroundColor: theme.colors.surfaceDark,
                padding: theme.spacing.md,
                borderRadius: theme.borderRadius.md,
                marginBottom: theme.spacing.sm,
                width: `48%`,
                alignItems: 'center',
              }}
            >
              {stat.icon && (
                <Text style={{ fontSize: 28, marginBottom: theme.spacing.sm }}>
                  {stat.icon}
                </Text>
              )}
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xxl,
                  fontWeight: '700' as const,
                  color: stat.color || theme.colors.primary,
                  marginBottom: theme.spacing.xs,
                }}
              >
                {stat.value}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                  textAlign: 'center',
                  marginBottom: theme.spacing.xs,
                }}
              >
                {stat.label}
              </Text>
              {stat.change && (
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xs,
                    color: stat.change.value >= 0 ? theme.colors.success : theme.colors.error,
                  }}
                >
                  {stat.change.value >= 0 ? '↗' : '↘'} {Math.abs(stat.change.value)}% {stat.change.label}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </Card>
    );
  }

  // Default variant - horizontal list
  return (
    <Card padding="md" style={style}>
      {title && (
        <Text
          style={{
            fontSize: theme.typography.fontSize.lg,
            fontWeight: 'semibold',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}
        >
          {title}
        </Text>
      )}

      <View>
        {stats.map((stat, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => onStatPress?.(stat)}
            activeOpacity={0.7}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: theme.spacing.md,
              borderBottomWidth: index < stats.length - 1 ? 1 : 0,
              borderBottomColor: theme.colors.border,
            }}
          >
            {stat.icon && (
              <Text
                style={{
                  fontSize: 24,
                  marginRight: theme.spacing.md,
                  width: 30,
                  textAlign: 'center',
                }}
              >
                {stat.icon}
              </Text>
            )}

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.md,
                  color: theme.colors.textSecondary,
                  marginBottom: 2,
                }}
              >
                {stat.label}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xl,
                  fontWeight: 'bold',
                  color: stat.color || theme.colors.text,
                }}
              >
                {stat.value}
              </Text>
            </View>

            {stat.change && (
              <View style={{ alignItems: 'flex-end' }}>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: stat.change.value >= 0 ? theme.colors.success : theme.colors.error,
                    marginBottom: 2,
                  }}
                >
                  {stat.change.value >= 0 ? '↗' : '↘'} {Math.abs(stat.change.value)}%
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xs,
                    color: theme.colors.textLight,
                  }}
                >
                  {stat.change.label}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </Card>
  );
}

// Progress Bar component for showing progress within stats
export function ProgressBar({
  progress,
  max = 100,
  color,
  showValue = false,
  height = 8,
  style,
}: {
  progress: number;
  max?: number;
  color?: string;
  showValue?: boolean;
  height?: number;
  animated?: boolean;
  style?: any;
}) {
  const { theme } = useTheme();
  const progressPercentage = Math.min((progress / max) * 100, 100);

  return (
    <View style={[{ marginVertical: theme.spacing.xs }, style]}>
      <View
        style={{
          height,
          backgroundColor: theme.colors.surfaceDark,
          borderRadius: height / 2,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            height: '100%',
            width: `${progressPercentage}%`,
            backgroundColor: color || theme.colors.primary,
            borderRadius: height / 2,
          }}
        />
      </View>
      {showValue && (
        <Text
          style={{
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.textSecondary,
            textAlign: 'center',
            marginTop: 4,
          }}
        >
          {progress} / {max}
        </Text>
      )}
    </View>
  );
}