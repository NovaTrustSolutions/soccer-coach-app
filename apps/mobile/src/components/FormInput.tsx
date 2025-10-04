import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface FormInputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  helperText?: string;
  variant?: 'outlined' | 'filled' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  style?: any;
  inputStyle?: any;
}

export function FormInput({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  helperText,
  variant = 'outlined',
  size = 'md',
  disabled = false,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoComplete,
  leftIcon,
  rightIcon,
  onRightIconPress,
  style,
  inputStyle,
}: FormInputProps) {
  const { theme, isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const sizeStyles = {
    sm: {
      height: 40,
      paddingHorizontal: theme.spacing.sm,
      fontSize: theme.typography.fontSize.sm,
    },
    md: {
      height: 48, // Mobile guideline: 48px minimum
      paddingHorizontal: theme.spacing.md,
      fontSize: theme.typography.fontSize.md,
    },
    lg: {
      height: 56,
      paddingHorizontal: theme.spacing.lg,
      fontSize: theme.typography.fontSize.lg,
    },
  };

  const getBorderColor = () => {
    if (error) return theme.colors.error;
    if (isFocused) return theme.colors.primary;
    if (disabled) return theme.colors.border;
    return isDark ? theme.colors.darkBorder : theme.colors.border;
  };

  const getBackgroundColor = () => {
    if (disabled) return theme.colors.surfaceDark;
    if (variant === 'filled') {
      return isDark ? theme.colors.darkSurface : theme.colors.surfaceDark;
    }
    return 'transparent';
  };

  const variantStyles = {
    outlined: {
      borderWidth: 1,
      borderColor: getBorderColor(),
      borderRadius: theme.borderRadius.md,
      backgroundColor: getBackgroundColor(),
    },
    filled: {
      borderBottomWidth: 1,
      borderBottomColor: getBorderColor(),
      borderRadius: 0,
      backgroundColor: getBackgroundColor(),
    },
    underline: {
      borderBottomWidth: 1,
      borderBottomColor: getBorderColor(),
      borderRadius: 0,
      backgroundColor: 'transparent',
    },
  };

  return (
    <View style={[{ marginBottom: theme.spacing.md }, style]}>
      {label && (
        <Text
          style={{
            fontSize: theme.typography.fontSize.sm,
            fontWeight: '500' as const,
            color: isDark ? theme.colors.darkText : theme.colors.text,
            marginBottom: theme.spacing.xs,
          }}
        >
          {label}
        </Text>
      )}

      <View style={{ position: 'relative' }}>
        {leftIcon && (
          <View
            style={{
              position: 'absolute',
              left: theme.spacing.md,
              top: '50%',
              transform: [{ translateY: -12 }],
              zIndex: 1,
            }}
          >
            {leftIcon}
          </View>
        )}

        <TextInput
          style={[
            {
              color: isDark ? theme.colors.darkText : theme.colors.text,
              paddingLeft: leftIcon ? theme.spacing.xl + 20 : sizeStyles[size].paddingHorizontal,
              paddingRight: rightIcon ? theme.spacing.xl + 20 : sizeStyles[size].paddingHorizontal,
              ...sizeStyles[size],
              ...variantStyles[variant],
            },
            inputStyle,
          ]}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textLight}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          editable={!disabled}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
        />

        {rightIcon && (
          <TouchableOpacity
            style={{
              position: 'absolute',
              right: theme.spacing.md,
              top: '50%',
              transform: [{ translateY: -12 }],
              zIndex: 1,
            }}
            onPress={onRightIconPress}
            disabled={disabled}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>

      {(error || helperText) && (
        <Text
          style={{
            fontSize: theme.typography.fontSize.sm,
            color: error ? theme.colors.error : theme.colors.textSecondary,
            marginTop: theme.spacing.xs,
          }}
        >
          {error || helperText}
        </Text>
      )}
    </View>
  );
}

// Specialized form components
export function SearchInput({ onSearch, ...props }: FormInputProps & { onSearch?: (text: string) => void }) {
  const handleChangeText = (text: string) => {
    props.onChangeText(text);
    onSearch?.(text);
  };

  return (
    <FormInput
      {...props}
      placeholder="Search..."
      onChangeText={handleChangeText}
      leftIcon={<Text>🔍</Text>}
    />
  );
}

export function PasswordInput({ ...props }: FormInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <FormInput
      {...props}
      secureTextEntry={!showPassword}
      rightIcon={
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Text>{showPassword ? '🙈' : '👁️'}</Text>
        </TouchableOpacity>
      }
      onRightIconPress={() => setShowPassword(!showPassword)}
    />
  );
}