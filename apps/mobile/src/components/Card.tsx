import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  margin?: 'none' | 'sm' | 'md' | 'lg';
  style?: any;
  contentStyle?: any;
}

export function Card({
  children,
  onPress,
  variant = 'elevated',
  padding = 'md',
  margin = 'none',
  style,
  contentStyle,
}: CardProps) {
  const { theme, isDark } = useTheme();

  const getVariantStyles = () => {
    const baseStyles = {
      backgroundColor: isDark ? theme.colors.darkSurface : theme.colors.surface,
    };

    switch (variant) {
      case 'elevated':
        return {
          ...baseStyles,
          ...theme.shadows.md,
        };
      case 'outlined':
        return {
          ...baseStyles,
          borderWidth: 1,
          borderColor: isDark ? theme.colors.darkBorder : theme.colors.border,
        };
      case 'filled':
        return {
          backgroundColor: isDark ? theme.colors.darkBackground : theme.colors.background,
        };
      default:
        return baseStyles;
    }
  };

  const getPaddingStyles = () => {
    switch (padding) {
      case 'none': return {};
      case 'sm': return { padding: theme.spacing.sm };
      case 'md': return { padding: theme.spacing.md };
      case 'lg': return { padding: theme.spacing.lg };
      default: return { padding: theme.spacing.md };
    }
  };

  const getMarginStyles = () => {
    switch (margin) {
      case 'none': return {};
      case 'sm': return { margin: theme.spacing.sm };
      case 'md': return { margin: theme.spacing.md };
      case 'lg': return { margin: theme.spacing.lg };
      default: return {};
    }
  };

  const cardStyles = [
    {
      borderRadius: theme.borderRadius.lg,
      ...getVariantStyles(),
      ...getPaddingStyles(),
      ...getMarginStyles(),
    },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyles}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={contentStyle}>
          {children}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyles}>
      <View style={contentStyle}>
        {children}
      </View>
    </View>
  );
}

// Specialized card components for common use cases
export function SectionCard({ title, children, ...props }: CardProps & { title?: string }) {
  const { theme } = useTheme();

  return (
    <Card {...props}>
      {title && (
        <View style={{ marginBottom: theme.spacing.md }}>
          {typeof title === 'string' ? (
            <Text
              style={{
                fontSize: theme.typography.fontSize.lg,
                fontWeight: theme.typography.fontWeight.semibold,
                color: theme.colors.text,
              }}
            >
              {title}
            </Text>
          ) : (
            title
          )}
        </View>
      )}
      {children}
    </Card>
  );
}

export function StatsCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  ...props
}: CardProps & {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: { value: number; label: string };
}) {
  const { theme } = useTheme();

  return (
    <Card {...props} padding="md">
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {icon && (
          <View style={{ marginRight: theme.spacing.md }}>
            {icon}
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: theme.typography.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: 4,
            }}
          >
            {title}
          </Text>
          <Text
            style={{
              fontSize: theme.typography.fontSize.xxl,
              fontWeight: theme.typography.fontWeight.bold,
              color: theme.colors.text,
              marginBottom: 2,
            }}
          >
            {value}
          </Text>
          {subtitle && (
            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.textSecondary,
              }}
            >
              {subtitle}
            </Text>
          )}
          {trend && (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: trend.value >= 0 ? theme.colors.success : theme.colors.error,
                  marginRight: 4,
                }}
              >
                {trend.value >= 0 ? '↗' : '↘'} {Math.abs(trend.value)}%
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: theme.colors.textLight,
                }}
              >
                {trend.label}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}