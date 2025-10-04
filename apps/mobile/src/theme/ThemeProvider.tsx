import React, { createContext, useContext, ReactNode } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface Theme {
  colors: {
    primary: string;
    primaryLight: string;
    primaryDark: string;
    secondary: string;
    secondaryLight: string;
    secondaryDark: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    background: string;
    surface: string;
    surfaceDark: string;
    text: string;
    textSecondary: string;
    textLight: string;
    border: string;
    divider: string;
    darkBackground: string;
    darkSurface: string;
    darkText: string;
    darkTextSecondary: string;
    darkBorder: string;
    fieldGreen: string;
    soccerWhite: string;
    soccerBlack: string;
    goalLine: string;
    centerLine: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    round: number;
  };
  typography: {
    fontSize: {
      xs: number;
      sm: number;
      md: number;
      lg: number;
      xl: number;
      xxl: number;
      xxxl: number;
      huge: number;
    };
    fontWeight: {
      light: string;
      normal: string;
      medium: string;
      semibold: string;
      bold: string;
      extrabold: string;
    };
    fontFamily: {
      regular: string;
      medium: string;
      bold: string;
    };
  };
  shadows: {
    sm: any;
    md: any;
    lg: any;
  };
}

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  theme: Theme;
  children: ReactNode;
}

export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const [isDark, setIsDark] = React.useState(false);

  const toggleTheme = React.useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  const value = React.useMemo(() => ({
    theme,
    isDark,
    toggleTheme,
  }), [theme, isDark, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Themed components
interface ThemedViewProps {
  style?: any;
  children: ReactNode;
}

export function ThemedView({ style, children }: ThemedViewProps) {
  const { theme, isDark } = useTheme();

  return (
    <View style={[
      {
        backgroundColor: isDark ? theme.colors.darkBackground : theme.colors.background,
      },
      style,
    ]}>
      {children}
    </View>
  );
}

interface ThemedTextProps {
  style?: any;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl' | 'huge';
  weight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  children: ReactNode;
}

export function ThemedText({
  style,
  variant = 'primary',
  size = 'md',
  weight = 'normal',
  children
}: ThemedTextProps) {
  const { theme, isDark } = useTheme();

  const colorMap = {
    primary: isDark ? theme.colors.darkText : theme.colors.text,
    secondary: theme.colors.textSecondary,
    success: theme.colors.success,
    warning: theme.colors.warning,
    error: theme.colors.error,
  };

  return (
    <Text style={[
      {
        color: colorMap[variant],
        fontSize: theme.typography.fontSize[size],
        fontWeight: theme.typography.fontWeight[weight],
      },
      style,
    ]}>
      {children}
    </Text>
  );
}

interface ThemedButtonProps {
  style?: any;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  onPress: () => void;
  children: ReactNode;
  disabled?: boolean;
}

export function ThemedButton({
  style,
  variant = 'primary',
  size = 'md',
  onPress,
  children,
  disabled = false,
}: ThemedButtonProps) {
  const { theme } = useTheme();

  const sizeStyles = {
    sm: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.sm,
    },
    md: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
    },
    lg: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
    },
  };

  const variantStyles = {
    primary: {
      backgroundColor: theme.colors.primary,
    },
    secondary: {
      backgroundColor: theme.colors.secondary,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
  };

  return (
    <TouchableOpacity
      style={[
        sizeStyles[size],
        variantStyles[variant],
        disabled && { opacity: 0.5 },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={{
        color: variant === 'outline' ? theme.colors.primary : theme.colors.soccerWhite,
        fontSize: theme.typography.fontSize[size],
        fontWeight: theme.typography.fontWeight[weight as keyof typeof theme.typography.fontWeight] as 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900',
        textAlign: 'center',
      }}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}