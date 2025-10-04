export const SoccerTheme = {
  colors: {
    // Primary colors
    primary: '#2E7D32', // Soccer field green
    primaryLight: '#60AD5E',
    primaryDark: '#005005',

    // Secondary colors
    secondary: '#FF6B35', // Soccer orange
    secondaryLight: '#FF9A73',
    secondaryDark: '#C53E1A',

    // Status colors
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#2196F3',

    // Neutral colors
    background: '#FFFFFF',
    surface: '#F5F5F5',
    surfaceDark: '#E0E0E0',
    text: '#212121',
    textSecondary: '#757575',
    textLight: '#BDBDBD',
    border: '#E0E0E0',
    divider: '#BDBDBD',

    // Dark mode colors
    darkBackground: '#121212',
    darkSurface: '#1E1E1E',
    darkText: '#FFFFFF',
    darkTextSecondary: '#B3B3B3',
    darkBorder: '#333333',

    // Soccer specific colors
    fieldGreen: '#2E7D32',
    soccerWhite: '#FFFFFF',
    soccerBlack: '#000000',
    goalLine: '#FFFFFF',
    centerLine: '#FFFFFF',
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
    round: 50,
  },

  typography: {
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 30,
      huge: 36,
    },
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
    fontFamily: {
      regular: 'System',
      medium: 'System',
      bold: 'System',
    },
  },

  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.22,
      shadowRadius: 2.22,
      elevation: 3,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.30,
      shadowRadius: 4.65,
      elevation: 8,
    },
  },
};