import React, { useState } from 'react';
import { View, ScrollView, RefreshControl, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { SectionCard, TouchButton, DrillCard, SearchInput, StatsCard } from '../components';
import { Drill } from '../components/DrillCard';

export function TrainScreen() {
  const { theme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  // Mock drill data
  const [drills] = useState<Drill[]>([
    {
      id: '1',
      title: 'Ball Control Circuit',
      description: 'Improve first touch and ball control with this comprehensive circuit',
      category: 'Ball Control',
      difficulty: 'Beginner',
      duration: 15,
      players: '2-4 players',
      equipment: ['Cones', 'Soccer ball'],
      instructions: [
        'Set up cones in a 10x10 area',
        'Players dribble through cones focusing on close control',
        'Practice different surfaces of the foot',
      ],
      tips: ['Keep your head up', 'Use both feet'],
      tags: ['dribbling', 'control', 'warm-up'],
    },
    {
      id: '2',
      title: 'Passing Under Pressure',
      description: 'Develop accurate passing skills while under defensive pressure',
      category: 'Passing',
      difficulty: 'Intermediate',
      duration: 20,
      players: '4-6 players',
      equipment: ['Soccer balls', 'Cones'],
      instructions: [
        'Players form two lines facing each other',
        'Defender applies pressure as passer delivers ball',
        'Rotate positions after each pass',
      ],
      tips: ['Weight of pass is crucial', 'Use inside of foot'],
      tags: ['passing', 'pressure', 'accuracy'],
    },
    {
      id: '3',
      title: 'Shooting Accuracy Challenge',
      description: 'Improve shooting precision with various targets and distances',
      category: 'Shooting',
      difficulty: 'Advanced',
      duration: 25,
      players: '2-8 players',
      equipment: ['Soccer balls', 'Goal', 'Cones'],
      instructions: [
        'Set up multiple shooting stations',
        'Players rotate through different angles and distances',
        'Focus on technique and accuracy over power',
      ],
      tips: ['Follow through completely', 'Plant foot placement'],
      tags: ['shooting', 'accuracy', 'finishing'],
    },
  ]);

  const categories = ['All', 'Ball Control', 'Passing', 'Shooting', 'Defending', 'Fitness'];

  const filteredDrills = drills.filter(drill => {
    const matchesSearch = drill.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         drill.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || drill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const trainingStats = [
    {
      label: 'Drills Completed',
      value: 24,
      icon: '✅',
      color: theme.colors.success,
      change: { value: 12, label: 'this week' },
    },
    {
      label: 'Total Time',
      value: '18h',
      icon: '⏱️',
      color: theme.colors.info,
      change: { value: 8, label: 'this month' },
    },
    {
      label: 'Favorite Drills',
      value: 8,
      icon: '❤️',
      color: theme.colors.warning,
    },
    {
      label: 'Skill Rating',
      value: '7.5',
      icon: '⭐',
      color: theme.colors.primary,
      change: { value: 0.5, label: 'improvement' },
    },
  ];

  const handleDrillPress = (drill: Drill) => {
    console.log('Drill pressed:', drill.title);
  };

  const handleFavoriteDrill = (drill: Drill) => {
    console.log('Favorite drill:', drill.title);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: theme.spacing.md }}
      >
        {/* Training Overview */}
        <StatsCard
          title="Training Progress"
          stats={trainingStats}
          variant="grid"
          columns={2}
          style={{ marginBottom: theme.spacing.lg }}
        />

        {/* Search and Filters */}
        <SectionCard style={{ marginBottom: theme.spacing.lg }}>
          <SearchInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search drills..."
            style={{ marginBottom: theme.spacing.md }}
          />

          {/* Category Filters */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={{
                  backgroundColor: selectedCategory === category
                    ? theme.colors.primary
                    : theme.colors.surfaceDark,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.sm,
                  borderRadius: theme.borderRadius.md,
                  marginRight: theme.spacing.sm,
                  marginBottom: theme.spacing.sm,
                }}
              >
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: selectedCategory === category
                      ? 'white'
                      : theme.colors.textSecondary,
                    fontWeight: selectedCategory === category ? 'semibold' : 'normal',
                  }}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </SectionCard>

        {/* Quick Actions */}
        <SectionCard
          title="Quick Start"
          style={{ marginBottom: theme.spacing.lg }}
        >
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ width: '48%', marginBottom: theme.spacing.md }}>
              <TouchButton
                title="🎯 Daily Challenge"
                variant="primary"
                onPress={() => console.log('Daily challenge')}
                fullWidth
              />
            </View>
            <View style={{ width: '48%', marginBottom: theme.spacing.md }}>
              <TouchButton
                title="⚡ Quick Session"
                variant="secondary"
                onPress={() => console.log('Quick session')}
                fullWidth
              />
            </View>
          </View>
        </SectionCard>

        {/* Drill Library */}
        <SectionCard title={`Drill Library (${filteredDrills.length} drills)`}>
          {filteredDrills.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: theme.spacing.xl }}>
              <Text style={{ fontSize: 48, marginBottom: theme.spacing.md }}>
                📚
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
                No drills found
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.md,
                  color: theme.colors.textSecondary,
                  textAlign: 'center',
                }}
              >
                {searchQuery || selectedCategory !== 'All'
                  ? 'Try adjusting your search or filters'
                  : 'Start building your drill library'}
              </Text>
            </View>
          ) : (
            filteredDrills.map((drill) => (
              <DrillCard
                key={drill.id}
                drill={drill}
                onPress={handleDrillPress}
                onFavorite={handleFavoriteDrill}
                variant="default"
                showDetails={false}
              />
            ))
          )}
        </SectionCard>

        {/* Training Tips */}
        <SectionCard title="💡 Training Tips">
          <View style={{ paddingVertical: theme.spacing.sm }}>
            <Text
              style={{
                fontSize: theme.typography.fontSize.md,
                fontWeight: 'semibold',
                color: theme.colors.text,
                marginBottom: theme.spacing.sm,
              }}
            >
              Focus on Quality Over Quantity
            </Text>
            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.textSecondary,
                lineHeight: 20,
              }}
            >
              It's better to perform 10 perfect repetitions than 50 sloppy ones.
              Focus on proper technique and form in every drill.
            </Text>
          </View>
        </SectionCard>
      </ScrollView>
    </View>
  );
}