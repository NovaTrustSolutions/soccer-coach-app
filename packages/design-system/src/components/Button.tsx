import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { soccerTheme } from '../theme/soccer-theme';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
}) => {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: soccerTheme.borderRadius.lg,
      paddingHorizontal: soccerTheme.components.button.padding[size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'].split(' ')[1]?.replace('rem', '') + 'rem' || '1rem',
      paddingVertical: soccerTheme.components.button.padding[size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'].split(' ')[0]?.replace('rem', '') + 'rem' || '0.75rem',
      minHeight: soccerTheme.components.button.height[size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'],
    };

    if (fullWidth) {
      baseStyle.width = '100%';
    }

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: disabled ? soccerTheme.colors.gray[400] : soccerTheme.colors.primary[600],
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: disabled ? soccerTheme.colors.gray[200] : soccerTheme.colors.secondary[100],
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderColor: disabled ? soccerTheme.colors.gray[400] : soccerTheme.colors.primary[600],
        };
      case 'ghost':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      default:
        return baseStyle;
    }
  };

  const getTextColor = (): string => {
    if (disabled) return soccerTheme.colors.gray[500];

    switch (variant) {
      case 'primary':
        return soccerTheme.colors.text.light;
      case 'secondary':
        return soccerTheme.colors.text.primary;
      case 'outline':
        return soccerTheme.colors.primary[600];
      case 'ghost':
        return soccerTheme.colors.primary[600];
      default:
        return soccerTheme.colors.text.light;
    }
  };

  const getFontSize = (): TextStyle => {
    switch (size) {
      case 'sm':
        return { fontSize: 14, fontWeight: '600' };
      case 'lg':
        return { fontSize: 18, fontWeight: '700' };
      default:
        return { fontSize: 16, fontWeight: '600' };
    }
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), disabled && { opacity: 0.5 }, style]}
      onPress={disabled || loading ? undefined : onPress}
      activeOpacity={0.8}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? soccerTheme.colors.text.light : soccerTheme.colors.primary[600]}
        />
      ) : (
        <>
          {leftIcon && <>{leftIcon} </>}
          <Text
            style={[
              {
                color: getTextColor(),
                textAlign: 'center',
                fontFamily: soccerTheme.typography.fontFamily.primary,
              },
              getFontSize(),
              textStyle,
            ]}
          >
            {title}
          </Text>
          {rightIcon && <> {rightIcon}</>}
        </>
      )}
    </TouchableOpacity>
  );
};