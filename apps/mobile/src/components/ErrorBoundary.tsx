import React, { Component, ReactNode } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ErrorBoundaryClass extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error to monitoring service
    this.logErrorToService(error, errorInfo);

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private logErrorToService = (error: Error, errorInfo: React.ErrorInfo) => {
    try {
      // In production, integrate with crash reporting service
      console.error('ErrorBoundary caught an error:', error, errorInfo);

      // Store error details for crash reporting
      const errorReport = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: Date.now(),
        userAgent: 'React Native App',
        url: 'mobile-app',
      };

      // Store in MMKV for later reporting
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();

      const existingReports = storage.getString('error_reports') || '[]';
      const reports = JSON.parse(existingReports);
      reports.push(errorReport);

      // Keep only last 50 error reports
      if (reports.length > 50) {
        reports.splice(0, reports.length - 50);
      }

      storage.set('error_reports', JSON.stringify(reports));
    } catch (loggingError) {
      console.warn('Failed to log error to service:', loggingError);
    }
  };

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  private handleReportIssue = () => {
    // In production, open email client or issue reporting system
    console.log('Report issue clicked');
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return <ErrorFallback onRetry={this.handleRetry} onReportIssue={this.handleReportIssue} />;
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  onRetry: () => void;
  onReportIssue: () => void;
}

function ErrorFallback({ onRetry, onReportIssue }: ErrorFallbackProps) {
  const { theme } = useTheme();

  return (
    <View style={{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.background,
    }}>
      <View style={{
        alignItems: 'center',
        maxWidth: 300,
      }}>
        <Text style={{
          fontSize: theme.typography.fontSize.xl,
          fontWeight: 'bold' as const,
          color: theme.colors.error,
          marginBottom: theme.spacing.md,
          textAlign: 'center',
        }}>
          Oops! Something went wrong
        </Text>

        <Text style={{
          fontSize: theme.typography.fontSize.md,
          color: theme.colors.textSecondary,
          marginBottom: theme.spacing.lg,
          textAlign: 'center',
          lineHeight: 24,
        }}>
          We're sorry, but something unexpected happened. Please try again or report this issue.
        </Text>

        <TouchableOpacity
          style={{
            backgroundColor: theme.colors.primary,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            borderRadius: theme.borderRadius.md,
            marginBottom: theme.spacing.md,
            minWidth: 120,
          }}
          onPress={onRetry}
        >
          <Text style={{
            color: theme.colors.soccerWhite,
            fontSize: theme.typography.fontSize.md,
            fontWeight: theme.typography.fontWeight.semibold,
            textAlign: 'center',
          }}>
            Try Again
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            paddingVertical: theme.spacing.sm,
            minWidth: 120,
          }}
          onPress={onReportIssue}
        >
          <Text style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.fontSize.sm,
            textAlign: 'center',
          }}>
            Report Issue
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Functional component wrapper for easier usage with hooks
export function ErrorBoundary(props: Props) {
  return <ErrorBoundaryClass {...props} />;
}

// Hook for error reporting
export function useErrorReporting() {
  const reportError = React.useCallback((error: Error, context?: string) => {
    console.error(`Error reported${context ? ` in ${context}` : ''}:`, error);

    // In production, send to error reporting service
    const errorReport = {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: Date.now(),
      userAgent: 'React Native App',
    };

    try {
      const { MMKV } = require('react-native-mmkv');
      const storage = new MMKV();

      const existingReports = storage.getString('manual_error_reports') || '[]';
      const reports = JSON.parse(existingReports);
      reports.push(errorReport);

      if (reports.length > 25) {
        reports.splice(0, reports.length - 25);
      }

      storage.set('manual_error_reports', JSON.stringify(reports));
    } catch (storageError) {
      console.warn('Failed to store error report:', storageError);
    }
  }, []);

  return { reportError };
}