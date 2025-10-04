import React, { useState } from 'react';
import { View, ScrollView, RefreshControl, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { SectionCard, TouchButton, LevelProgress, StatsCard } from '../components';
import { userStore } from '../stores/UserStore';

export function HomeScreen() {
  const { theme } = useTheme();
  const stats = userStore.stats;
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const quickStats = [
    {
      label: 'Total Sessions',
      value: stats.totalSessions,
      icon: '⚽',
      color: theme.colors.primary,
    },
    {
      label: 'Total Goals',
      value: stats.totalGoals,
      icon: '🎯',
      color: theme.colors.success,
    },
    {
      label: 'Total Assists',
      value: stats.totalAssists,
      icon: '🤝',
      color: theme.colors.info,
    },
    {
      label: 'Win Rate',
      value: '85%',
      icon: '🏆',
      color: theme.colors.warning,
      change: { value: 5, label: 'vs last month' },
    },
  ];

  const quickActions = [
    {
      title: 'Start Training',
      icon: '⚽',
      variant: 'primary' as const,
      onPress: () => console.log('Start Training'),
    },
    {
      title: 'View Schedule',
      icon: '📅',
      variant: 'secondary' as const,
      onPress: () => console.log('View Schedule'),
    },
    {
      title: 'Team Roster',
      icon: '👥',
      variant: 'outline' as const,
      onPress: () => console.log('Team Roster'),
    },
    {
      title: 'View Stats',
      icon: '📊',
      variant: 'outline' as const,
      onPress: () => console.log('View Stats'),
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: theme.spacing.md }}
      >
        {/* Welcome Section */}
        <SectionCard
          title="Welcome back, Player!"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <LevelProgress
            currentLevel={stats.level}
            currentXP={stats.xp}
            xpToNextLevel={stats.xpToNextLevel}
            variant="detailed"
            style={{ marginTop: theme.spacing.md }}
          />
        </SectionCard>

        {/* Quick Stats */}
        <StatsCard
          title="Performance Overview"
          stats={quickStats}
          variant="grid"
          columns={2}
          style={{ marginBottom: theme.spacing.lg }}
        />

        {/* Quick Actions */}
        <SectionCard
          title="Quick Actions"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
            }}
          >
            {quickActions.map((action, index) => (
              <View
                key={index}
                style={{
                  width: '48%',
                  marginBottom: theme.spacing.md,
                }}
              >
                <TouchButton
                  title={action.title}
                  variant={action.variant}
                  size="md"
                  onPress={action.onPress}
                  fullWidth
                />
              </View>
            ))}
          </View>
        </SectionCard>

        {/* Today's Focus */}
        <SectionCard
          title="Today's Focus"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <View style={{ alignItems: 'center', paddingVertical: theme.spacing.md }}>
            <Text style={{ fontSize: 48, marginBottom: theme.spacing.md }}>
              🎯
            </Text>
            <Text
              style={{
                fontSize: theme.typography.fontSize.lg,
                fontWeight: 'semibold',
                color: theme.colors.text,
                marginBottom: theme.spacing.sm,
                textAlign: 'center',
              }}
            >
              Ball Control Drills
            </Text>
            <Text
              style={{
                fontSize: theme.typography.fontSize.md,
                color: theme.colors.textSecondary,
                textAlign: 'center',
                marginBottom: theme.spacing.lg,
              }}
            >
              Focus on first touch and dribbling technique
            </Text>
            <TouchButton
              title="Start Drill"
              variant="primary"
              onPress={() => console.log('Start Drill')}
            />
          </View>
        </SectionCard>

        {/* Recent Achievements */}
        <SectionCard title="Recent Achievements">
          <View style={{ alignItems: 'center', paddingVertical: theme.spacing.md }}>
            <Text style={{ fontSize: 48, marginBottom: theme.spacing.md }}>
              🏆
            </Text>
            <Text
              style={{
                fontSize: theme.typography.fontSize.md,
                fontWeight: 'semibold',
                color: theme.colors.text,
                marginBottom: theme.spacing.sm,
                textAlign: 'center',
              }}
            >
              Perfect Attendance
            </Text>
            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.textSecondary,
                textAlign: 'center',
                marginBottom: theme.spacing.md,
              }}
            >
              Completed 7 consecutive training sessions
            </Text>
            <View
              style={{
                backgroundColor: theme.colors.success,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.sm,
                borderRadius: theme.borderRadius.md,
              }}
            >
              <Text
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: theme.typography.fontSize.sm,
                }}
              >
                +50 XP Earned
              </Text>
            </View>
          </View>
        </SectionCard>
      </ScrollView>
    </View>
  );
}