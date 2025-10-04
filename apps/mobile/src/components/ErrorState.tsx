import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryText?: string;
  variant?: 'default' | 'offline' | 'network' | 'generic';
  style?: any;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'Please try again later',
  onRetry,
  retryText = 'Try Again',
  variant = 'default',
  style,
}: ErrorStateProps) {
  const { theme } = useTheme();

  const getVariantConfig = () => {
    switch (variant) {
      case 'offline':
        return {
          icon: '📱',
          title: 'You\'re offline',
          message: 'Please check your internet connection',
          color: theme.colors.warning,
        };
      case 'network':
        return {
          icon: '🌐',
          title: 'Connection Error',
          message: 'Unable to connect to the server',
          color: theme.colors.error,
        };
      case 'generic':
        return {
          icon: '⚠️',
          title,
          message,
          color: theme.colors.error,
        };
      default:
        return {
          icon: '😕',
          title,
          message,
          color: theme.colors.error,
        };
    }
  };

  const config = getVariantConfig();

  return (
    <View
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          padding: theme.spacing.xl,
          flex: 1,
        },
        style,
      ]}
    >
      <Text style={{ fontSize: 64, marginBottom: theme.spacing.lg }}>
        {config.icon}
      </Text>

      <Text
        style={{
          fontSize: theme.typography.fontSize.xl,
          fontWeight: '700' as const,
          color: config.color,
          marginBottom: theme.spacing.md,
          textAlign: 'center',
        }}
      >
        {config.title}
      </Text>

      <Text
        style={{
          fontSize: theme.typography.fontSize.md,
          color: theme.colors.textSecondary,
          textAlign: 'center',
          marginBottom: theme.spacing.xl,
          lineHeight: 22,
        }}
      >
        {config.message}
      </Text>

      {onRetry && (
        <TouchableOpacity
          style={{
            backgroundColor: theme.colors.primary,
            paddingHorizontal: theme.spacing.xl,
            paddingVertical: theme.spacing.md,
            borderRadius: theme.borderRadius.md,
          }}
          onPress={onRetry}
        >
          <Text
            style={{
              color: 'white',
              fontSize: theme.typography.fontSize.md,
              fontWeight: '600' as const,
            }}
          >
            {retryText}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// Offline indicator component
export function OfflineIndicator({
  isOnline,
  style,
}: {
  isOnline: boolean;
  style?: any;
}) {
  const { theme } = useTheme();

  if (isOnline) return null;

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.warning,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          alignItems: 'center',
        },
        style,
      ]}
    >
      <Text
        style={{
          color: 'white',
          fontSize: theme.typography.fontSize.sm,
          fontWeight: '600' as const,
        }}
      >
        📱 You're offline - Some features may be limited
      </Text>
    </View>
  );
}

// Network status hook (simplified version)
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = React.useState(true);

  React.useEffect(() => {
    // In a real app, you'd use a library like @react-native-community/netinfo
    // For now, we'll simulate network status
    const checkNetworkStatus = () => {
      // Simulate network check
      setIsOnline(Math.random() > 0.1); // 90% chance of being online
    };

    checkNetworkStatus();
    const interval = setInterval(checkNetworkStatus, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return { isOnline };
}