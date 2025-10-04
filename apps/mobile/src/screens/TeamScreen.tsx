import React, { useState } from 'react';
import { View, ScrollView, RefreshControl, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { SectionCard, TouchButton, PlayerCard, SearchInput, StatsCard } from '../components';
import { Player } from '../components/PlayerCard';

export function TeamScreen() {
  const { theme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  // Mock team data
  const [teamMembers] = useState<Player[]>([
    {
      id: '1',
      name: 'Alex Johnson',
      position: 'Forward',
      level: 5,
      xp: 450,
      isActive: true,
      stats: { goals: 12, assists: 8, gamesPlayed: 15 },
    },
    {
      id: '2',
      name: 'Maria Garcia',
      position: 'Midfielder',
      level: 4,
      xp: 320,
      isActive: true,
      stats: { goals: 5, assists: 15, gamesPlayed: 18 },
    },
    {
      id: '3',
      name: 'David Chen',
      position: 'Defender',
      level: 3,
      xp: 280,
      isActive: false,
      stats: { goals: 2, assists: 3, gamesPlayed: 12 },
    },
    {
      id: '4',
      name: 'Sarah Williams',
      position: 'Goalkeeper',
      level: 6,
      xp: 520,
      isActive: true,
      stats: { goals: 0, assists: 1, gamesPlayed: 20 },
    },
  ]);

  const filteredMembers = teamMembers.filter(player =>
    player.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const teamStats = [
    {
      label: 'Active Players',
      value: teamMembers.filter(p => p.isActive).length,
      icon: '👥',
      color: theme.colors.success,
    },
    {
      label: 'Avg Level',
      value: Math.round(teamMembers.reduce((acc, p) => acc + p.level, 0) / teamMembers.length),
      icon: '⭐',
      color: theme.colors.warning,
    },
    {
      label: 'Total Goals',
      value: teamMembers.reduce((acc, p) => acc + (p.stats?.goals || 0), 0),
      icon: '🎯',
      color: theme.colors.primary,
    },
    {
      label: 'Total Assists',
      value: teamMembers.reduce((acc, p) => acc + (p.stats?.assists || 0), 0),
      icon: '🤝',
      color: theme.colors.info,
    },
  ];

  const handlePlayerPress = (player: Player) => {
    console.log('Player pressed:', player.name);
  };

  const handleEditPlayer = (player: Player) => {
    console.log('Edit player:', player.name);
  };

  const handleRemovePlayer = (player: Player) => {
    console.log('Remove player:', player.name);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: theme.spacing.md }}
      >
        {/* Team Overview */}
        <StatsCard
          title="Team Overview"
          stats={teamStats}
          variant="grid"
          columns={2}
          style={{ marginBottom: theme.spacing.lg }}
        />

        {/* Search and Actions */}
        <SectionCard style={{ marginBottom: theme.spacing.lg }}>
          <SearchInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search players..."
            style={{ marginBottom: theme.spacing.md }}
          />

          <TouchButton
            title="Add New Player"
            variant="primary"
            onPress={() => console.log('Add new player')}
            fullWidth
          />
        </SectionCard>

        {/* Team Roster */}
        <SectionCard title={`Team Roster (${filteredMembers.length} players)`}>
          {filteredMembers.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: theme.spacing.xl }}>
              <Text style={{ fontSize: 48, marginBottom: theme.spacing.md }}>
                👥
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
                No players found
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.md,
                  color: theme.colors.textSecondary,
                  textAlign: 'center',
                }}
              >
                {searchQuery ? 'Try adjusting your search terms' : 'Add your first player to get started'}
              </Text>
            </View>
          ) : (
            filteredMembers.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                onPress={handlePlayerPress}
                onEdit={handleEditPlayer}
                onRemove={handleRemovePlayer}
                showStats={true}
                variant="default"
              />
            ))
          )}
        </SectionCard>

        {/* Quick Actions */}
        <SectionCard title="Quick Actions">
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ width: '48%', marginBottom: theme.spacing.md }}>
              <TouchButton
                title="Schedule Practice"
                variant="outline"
                onPress={() => console.log('Schedule practice')}
                fullWidth
              />
            </View>
            <View style={{ width: '48%', marginBottom: theme.spacing.md }}>
              <TouchButton
                title="View Calendar"
                variant="outline"
                onPress={() => console.log('View calendar')}
                fullWidth
              />
            </View>
            <View style={{ width: '48%', marginBottom: theme.spacing.md }}>
              <TouchButton
                title="Team Stats"
                variant="outline"
                onPress={() => console.log('Team stats')}
                fullWidth
              />
            </View>
            <View style={{ width: '48%', marginBottom: theme.spacing.md }}>
              <TouchButton
                title="Send Message"
                variant="outline"
                onPress={() => console.log('Send message')}
                fullWidth
              />
            </View>
          </View>
        </SectionCard>
      </ScrollView>
    </View>
  );
}