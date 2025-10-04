import React, { useState } from 'react';
import { View, ScrollView, RefreshControl, Text, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { SectionCard, TouchButton, LevelProgress, AchievementGrid, FormInput } from '../components';
import { Achievement } from '../components/AchievementBadge';
import { authStore } from '../stores/AuthStore';
import { userStore } from '../stores/UserStore';

export function ProfileScreen() {
  const { theme } = useTheme();
  const user = authStore.user;
  const { stats } = userStore.getState();
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  // Mock achievements data
  const userAchievements: Achievement[] = [
    {
      id: '1',
      title: 'First Steps',
      description: 'Complete your first training session',
      icon: '🎯',
      rarity: 'common',
      xpReward: 10,
      unlockedAt: new Date(),
    },
    {
      id: '2',
      title: 'Goal Machine',
      description: 'Score 50 goals in total',
      icon: '⚽',
      rarity: 'rare',
      xpReward: 100,
      unlockedAt: new Date(),
    },
    {
      id: '3',
      title: 'Team Captain',
      description: 'Lead your team for 30 days',
      icon: '👑',
      rarity: 'epic',
      xpReward: 200,
      unlockedAt: new Date(),
    },
    {
      id: '4',
      title: 'Perfect Season',
      description: 'Win every game in a season',
      icon: '🏆',
      rarity: 'legendary',
      xpReward: 500,
      progress: { current: 8, target: 10 },
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => authStore.logout() },
      ]
    );
  };

  const handleSaveProfile = () => {
    setIsEditing(false);
    console.log('Save profile changes');
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: theme.spacing.md }}
      >
        {/* Profile Header */}
        <SectionCard style={{ marginBottom: theme.spacing.lg }}>
          <View style={{ alignItems: 'center', paddingVertical: theme.spacing.lg }}>
            <View
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                backgroundColor: theme.colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: theme.spacing.md,
              }}
            >
              <Text style={{ fontSize: 40 }}>
                {user?.name?.charAt(0) || '👤'}
              </Text>
            </View>

            {isEditing ? (
              <View style={{ width: '100%', marginBottom: theme.spacing.md }}>
                <FormInput
                  label="Name"
                  value={user?.name || ''}
                  onChangeText={() => {}}
                  style={{ marginBottom: theme.spacing.sm }}
                />
                <FormInput
                  label="Email"
                  value={user?.email || ''}
                  onChangeText={() => {}}
                />
              </View>
            ) : (
              <>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xxl,
                    fontWeight: 'bold',
                    color: theme.colors.text,
                    marginBottom: theme.spacing.sm,
                  }}
                >
                  {user?.name || 'Player Name'}
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.md,
                    color: theme.colors.textSecondary,
                    marginBottom: theme.spacing.md,
                  }}
                >
                  {user?.email || 'player@example.com'}
                </Text>
                <View
                  style={{
                    backgroundColor: theme.colors.secondary,
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.borderRadius.md,
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      fontWeight: 'semibold',
                      fontSize: theme.typography.fontSize.sm,
                    }}
                  >
                    {user?.role || 'Player'}
                  </Text>
                </View>
              </>
            )}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <TouchButton
              title={isEditing ? "Save Changes" : "Edit Profile"}
              variant={isEditing ? "primary" : "outline"}
              onPress={isEditing ? handleSaveProfile : () => setIsEditing(true)}
              style={{ flex: 1, marginRight: theme.spacing.sm }}
            />
            {isEditing && (
              <TouchButton
                title="Cancel"
                variant="ghost"
                onPress={() => setIsEditing(false)}
                style={{ flex: 1, marginLeft: theme.spacing.sm }}
              />
            )}
          </View>
        </SectionCard>

        {/* Level Progress */}
        <SectionCard
          title="Progress Overview"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <LevelProgress
            currentLevel={stats.level}
            currentXP={stats.xp}
            xpToNextLevel={stats.xpToNextLevel}
            variant="detailed"
          />
        </SectionCard>

        {/* User Stats */}
        <SectionCard
          title="Statistics"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <View style={{ alignItems: 'center', padding: theme.spacing.sm }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xxl,
                  fontWeight: 'bold',
                  color: theme.colors.primary,
                  marginBottom: 4,
                }}
              >
                {stats.totalSessions}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                Sessions
              </Text>
            </View>
            <View style={{ alignItems: 'center', padding: theme.spacing.sm }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xxl,
                  fontWeight: 'bold',
                  color: theme.colors.success,
                  marginBottom: 4,
                }}
              >
                {stats.totalGoals}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                Goals
              </Text>
            </View>
            <View style={{ alignItems: 'center', padding: theme.spacing.sm }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xxl,
                  fontWeight: 'bold',
                  color: theme.colors.info,
                  marginBottom: 4,
                }}
              >
                {stats.totalAssists}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                Assists
              </Text>
            </View>
            <View style={{ alignItems: 'center', padding: theme.spacing.sm }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xxl,
                  fontWeight: 'bold',
                  color: theme.colors.warning,
                  marginBottom: 4,
                }}
              >
                {stats.badges.length}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                Badges
              </Text>
            </View>
          </View>
        </SectionCard>

        {/* Achievements */}
        <SectionCard
          title="Achievements"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <AchievementGrid
            achievements={userAchievements}
            columns={3}
            onAchievementPress={(achievement) => console.log('Achievement:', achievement.title)}
          />
        </SectionCard>

        {/* Settings */}
        <SectionCard
          title="Settings"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: theme.spacing.md,
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.border,
            }}
            onPress={() => console.log('Notifications')}
          >
            <Text style={{ fontSize: 24, marginRight: theme.spacing.md }}>
              🔔
            </Text>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.md,
                  fontWeight: 'semibold',
                  color: theme.colors.text,
                }}
              >
                Notifications
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                Manage notification preferences
              </Text>
            </View>
            <Text style={{ fontSize: 16 }}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: theme.spacing.md,
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.border,
            }}
            onPress={() => console.log('Privacy')}
          >
            <Text style={{ fontSize: 24, marginRight: theme.spacing.md }}>
              🔒
            </Text>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.md,
                  fontWeight: 'semibold',
                  color: theme.colors.text,
                }}
              >
                Privacy & Data
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                Control your privacy settings
              </Text>
            </View>
            <Text style={{ fontSize: 16 }}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: theme.spacing.md,
            }}
            onPress={() => console.log('Help')}
          >
            <Text style={{ fontSize: 24, marginRight: theme.spacing.md }}>
              ❓
            </Text>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.md,
                  fontWeight: 'semibold',
                  color: theme.colors.text,
                }}
              >
                Help & Support
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                Get help and contact support
              </Text>
            </View>
            <Text style={{ fontSize: 16 }}>›</Text>
          </TouchableOpacity>
        </SectionCard>

        {/* Account Actions */}
        <SectionCard title="Account">
          <View style={{ paddingVertical: theme.spacing.sm }}>
            <TouchableOpacity
              style={{
                backgroundColor: theme.colors.error,
                padding: theme.spacing.md,
                borderRadius: theme.borderRadius.md,
                alignItems: 'center',
                marginBottom: theme.spacing.md,
              }}
              onPress={handleLogout}
            >
              <Text
                style={{
                  color: 'white',
                  fontWeight: 'semibold',
                  fontSize: theme.typography.fontSize.md,
                }}
              >
                Logout
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: theme.colors.surfaceDark,
                padding: theme.spacing.md,
                borderRadius: theme.borderRadius.md,
                alignItems: 'center',
              }}
              onPress={() => console.log('Delete account')}
            >
              <Text
                style={{
                  color: theme.colors.error,
                  fontWeight: 'semibold',
                  fontSize: theme.typography.fontSize.md,
                }}
              >
                Delete Account
              </Text>
            </TouchableOpacity>
          </View>
        </SectionCard>
      </ScrollView>
    </View>
  );
}