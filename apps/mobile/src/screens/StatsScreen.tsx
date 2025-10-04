import React, { useState } from 'react';
import { View, ScrollView, RefreshControl, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { SectionCard, TouchButton, StatsCard, AchievementBadge } from '../components';
import { ProgressBar } from '../components/StatsCard';
import { Achievement } from '../components/AchievementBadge';

export function StatsScreen() {
  const { theme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('This Month');

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const periods = ['This Week', 'This Month', 'This Season', 'All Time'];

  // Mock achievements data
  const recentAchievements: Achievement[] = [
    {
      id: '1',
      title: 'Perfect Attendance',
      description: 'Completed 7 consecutive training sessions',
      icon: '🏆',
      rarity: 'rare',
      xpReward: 50,
      unlockedAt: new Date(),
    },
    {
      id: '2',
      title: 'Goal Scorer',
      description: 'Scored 10 goals in matches',
      icon: '⚽',
      rarity: 'common',
      xpReward: 25,
      unlockedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: '3',
      title: 'Team Player',
      description: '15 assists in team games',
      icon: '🤝',
      rarity: 'epic',
      xpReward: 75,
      unlockedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  ];

  const performanceStats = [
    {
      label: 'Games Played',
      value: 18,
      icon: '🎮',
      color: theme.colors.primary,
      change: { value: 3, label: 'vs last month' },
    },
    {
      label: 'Goals Scored',
      value: 12,
      icon: '⚽',
      color: theme.colors.success,
      change: { value: 25, label: 'increase' },
    },
    {
      label: 'Assists',
      value: 8,
      icon: '🎯',
      color: theme.colors.info,
      change: { value: -5, label: 'vs last month' },
    },
    {
      label: 'Win Rate',
      value: '67%',
      icon: '🏆',
      color: theme.colors.warning,
      change: { value: 12, label: 'improvement' },
    },
  ];

  const skillProgress = [
    { skill: 'Ball Control', progress: 85, max: 100 },
    { skill: 'Passing', progress: 72, max: 100 },
    { skill: 'Shooting', progress: 68, max: 100 },
    { skill: 'Defending', progress: 61, max: 100 },
    { skill: 'Fitness', progress: 78, max: 100 },
  ];

  const weeklyActivity = [
    { day: 'Mon', sessions: 2, goals: 3 },
    { day: 'Tue', sessions: 1, goals: 1 },
    { day: 'Wed', sessions: 3, goals: 5 },
    { day: 'Thu', sessions: 1, goals: 2 },
    { day: 'Fri', sessions: 2, goals: 1 },
    { day: 'Sat', sessions: 4, goals: 8 },
    { day: 'Sun', sessions: 1, goals: 2 },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: theme.spacing.md }}
      >
        {/* Period Selector */}
        <SectionCard style={{ marginBottom: theme.spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.md }}>
            <Text
              style={{
                fontSize: theme.typography.fontSize.lg,
                fontWeight: 'semibold',
                color: theme.colors.text,
              }}
            >
              Performance Stats
            </Text>
            <View style={{ flexDirection: 'row' }}>
              {periods.map((period) => (
                <TouchableOpacity
                  key={period}
                  onPress={() => setSelectedPeriod(period)}
                  style={{
                    backgroundColor: selectedPeriod === period
                      ? theme.colors.primary
                      : theme.colors.surfaceDark,
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.borderRadius.md,
                    marginLeft: theme.spacing.sm,
                  }}
                >
                  <Text
                    style={{
                      fontSize: theme.typography.fontSize.sm,
                      color: selectedPeriod === period
                        ? 'white'
                        : theme.colors.textSecondary,
                      fontWeight: selectedPeriod === period ? 'semibold' : 'normal',
                    }}
                  >
                    {period}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <StatsCard
            stats={performanceStats}
            variant="grid"
            columns={2}
          />
        </SectionCard>

        {/* Skill Progress */}
        <SectionCard
          title="Skill Development"
          style={{ marginBottom: theme.spacing.lg }}
        >
          {skillProgress.map((skill, index) => (
            <View key={index} style={{ marginBottom: theme.spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.sm }}>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.md,
                    fontWeight: 'semibold',
                    color: theme.colors.text,
                  }}
                >
                  {skill.skill}
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.textSecondary,
                  }}
                >
                  {skill.progress}%
                </Text>
              </View>
              <ProgressBar
                progress={skill.progress}
                max={skill.max}
                color={theme.colors.primary}
                height={8}
              />
            </View>
          ))}
        </SectionCard>

        {/* Weekly Activity */}
        <SectionCard
          title="Weekly Activity"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <View style={{ paddingVertical: theme.spacing.sm }}>
            {weeklyActivity.map((day, index) => (
              <View
                key={index}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: theme.spacing.sm,
                  borderBottomWidth: index < weeklyActivity.length - 1 ? 1 : 0,
                  borderBottomColor: theme.colors.border,
                }}
              >
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.md,
                    color: theme.colors.text,
                    width: 50,
                  }}
                >
                  {day.day}
                </Text>
                <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
                  <View
                    style={{
                      height: 20,
                      backgroundColor: theme.colors.surfaceDark,
                      borderRadius: 10,
                      position: 'relative',
                    }}
                  >
                    <View
                      style={{
                        height: '100%',
                        width: `${(day.sessions / 4) * 100}%`,
                        backgroundColor: theme.colors.primary,
                        borderRadius: 10,
                        position: 'absolute',
                        left: 0,
                      }}
                    />
                  </View>
                </View>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.textSecondary,
                    marginLeft: theme.spacing.md,
                    width: 40,
                    textAlign: 'center',
                  }}
                >
                  {day.sessions}
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.success,
                    marginLeft: theme.spacing.sm,
                    width: 40,
                    textAlign: 'center',
                  }}
                >
                  {day.goals}
                </Text>
              </View>
            ))}
          </View>
        </SectionCard>

        {/* Recent Achievements */}
        <SectionCard
          title="Recent Achievements"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around' }}>
            {recentAchievements.map((achievement) => (
              <AchievementBadge
                key={achievement.id}
                achievement={achievement}
                size="md"
                style={{ margin: theme.spacing.xs }}
              />
            ))}
          </View>
        </SectionCard>

        {/* Detailed Analytics */}
        <SectionCard title="📈 Detailed Analytics">
          <View style={{ alignItems: 'center', paddingVertical: theme.spacing.lg }}>
            <Text style={{ fontSize: 48, marginBottom: theme.spacing.md }}>
              📊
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
              Advanced Analytics
            </Text>
            <Text
              style={{
                fontSize: theme.typography.fontSize.md,
                color: theme.colors.textSecondary,
                textAlign: 'center',
                marginBottom: theme.spacing.lg,
              }}
            >
              Unlock detailed performance insights and trends
            </Text>
            <TouchButton
              title="View Advanced Stats"
              variant="outline"
              onPress={() => console.log('View advanced stats')}
            />
          </View>
        </SectionCard>
      </ScrollView>
    </View>
  );
}