import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Card } from './Card';
import { useTheme } from '../theme/ThemeProvider';
import { Challenge, ChallengeProgress } from '../services/ChallengeService';

export interface ChallengeCardProps {
  challenge: Challenge;
  userProgress?: ChallengeProgress;
  onPress?: (challenge: Challenge) => void;
  onJoin?: (challenge: Challenge) => void;
  onShare?: (challenge: Challenge) => void;
  variant?: 'default' | 'compact' | 'featured';
  showProgress?: boolean;
  showRewards?: boolean;
}

export function ChallengeCard({
  challenge,
  userProgress,
  onPress,
  onJoin,
  onShare,
  variant = 'default',
  showProgress = true,
  showRewards = false,
}: ChallengeCardProps) {
  const { theme } = useTheme();
  const challengeService = require('../services/ChallengeService').challengeService;

  const getChallengeTypeIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'individual': '👤',
      'team': '👥',
      'global': '🌍',
    };
    return icons[type] || '🏆';
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      'skills': '🎯',
      'fitness': '💪',
      'team-based': '🤝',
      'seasonal': '🏅',
    };
    return icons[category] || '🏆';
  };

  const progress = userProgress ? challengeService.calculateProgress(userProgress.currentValue, userProgress.targetValue) : 0;
  const isCompleted = userProgress ? challengeService.isChallengeCompleted(userProgress) : false;
  const isActive = challengeService.isChallengeActive(challenge);
  const daysRemaining = challengeService.getDaysRemaining(challenge.endDate);

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        onPress={() => onPress?.(challenge)}
        activeOpacity={0.7}
        style={{
          backgroundColor: theme.colors.surface,
          padding: theme.spacing.md,
          marginVertical: theme.spacing.xs,
          marginHorizontal: theme.spacing.sm,
          borderRadius: theme.borderRadius.md,
          ...theme.shadows.sm,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: theme.typography.fontSize.md,
                fontWeight: '600',
                color: theme.colors.text,
                marginBottom: 4,
              }}
            >
              {challenge.title}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: challengeService.getChallengeStatusColor(challenge),
                  marginRight: theme.spacing.md,
                }}
              >
                {getChallengeTypeIcon(challenge.type)} {challenge.type}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}
              >
                {challengeService.formatMetric(challenge.rules.metric, challenge.rules.targetValue)}
              </Text>
            </View>
            {showProgress && userProgress && (
              <View style={{ marginTop: theme.spacing.xs }}>
                <View
                  style={{
                    height: 4,
                    backgroundColor: theme.colors.surfaceDark,
                    borderRadius: 2,
                    marginBottom: 4,
                  }}
                >
                  <View
                    style={{
                      height: '100%',
                      width: `${progress}%`,
                      backgroundColor: isCompleted ? theme.colors.success : theme.colors.primary,
                      borderRadius: 2,
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xs,
                    color: theme.colors.textSecondary,
                  }}
                >
                  {progress}% complete
                </Text>
              </View>
            )}
          </View>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onShare?.(challenge);
            }}
            style={{ padding: theme.spacing.sm }}
          >
            <Text style={{ fontSize: 16 }}>📤</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <Card
      onPress={() => onPress?.(challenge)}
      padding="md"
      style={{ marginVertical: theme.spacing.xs }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        {/* Challenge Icon */}
        <View
          style={{
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: challengeService.getChallengeStatusColor(challenge) + '20',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: theme.spacing.md,
          }}
        >
          <Text style={{ fontSize: 24 }}>
            {isCompleted ? '🏆' : getCategoryIcon(challenge.category)}
          </Text>
        </View>

        {/* Challenge Content */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: theme.spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.lg,
                  fontWeight: '600',
                  color: theme.colors.text,
                  marginBottom: 4,
                }}
              >
                {challenge.title}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.sm,
                }}
              >
                {challenge.description}
              </Text>
            </View>

            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                onShare?.(challenge);
              }}
              style={{ padding: theme.spacing.sm }}
            >
              <Text style={{ fontSize: 16 }}>📤</Text>
            </TouchableOpacity>
          </View>

          {/* Challenge Meta */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: theme.spacing.md, flexWrap: 'wrap' }}>
            <View
              style={{
                backgroundColor: challengeService.getChallengeStatusColor(challenge) + '20',
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: 2,
                borderRadius: theme.borderRadius.sm,
                marginRight: theme.spacing.md,
                marginBottom: theme.spacing.xs,
              }}
            >
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: challengeService.getChallengeStatusColor(challenge),
                  fontWeight: 'bold',
                }}
              >
                {getChallengeTypeIcon(challenge.type)} {challenge.type}
              </Text>
            </View>

            <View
              style={{
                backgroundColor: challengeService.getDifficultyColor(challenge.metadata.difficulty) + '20',
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: 2,
                borderRadius: theme.borderRadius.sm,
                marginRight: theme.spacing.md,
                marginBottom: theme.spacing.xs,
              }}
            >
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: challengeService.getDifficultyColor(challenge.metadata.difficulty),
                  fontWeight: 'bold',
                }}
              >
                {challenge.metadata.difficulty}
              </Text>
            </View>

            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.textSecondary,
                marginRight: theme.spacing.md,
                marginBottom: theme.spacing.xs,
              }}
            >
              🎯 {challengeService.formatMetric(challenge.rules.metric, challenge.rules.targetValue)}
            </Text>

            <Text
              style={{
                fontSize: theme.typography.fontSize.sm,
                color: theme.colors.textSecondary,
                marginRight: theme.spacing.md,
                marginBottom: theme.spacing.xs,
              }}
            >
              ⏱️ {daysRemaining} days left
            </Text>

            {challenge.metadata.featured && (
              <View
                style={{
                  backgroundColor: theme.colors.warning + '20',
                  paddingHorizontal: theme.spacing.sm,
                  paddingVertical: 2,
                  borderRadius: theme.borderRadius.sm,
                  marginBottom: theme.spacing.xs,
                }}
              >
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.xs,
                    color: theme.colors.warning,
                    fontWeight: 'bold',
                  }}
                >
                  ⭐ Featured
                </Text>
              </View>
            )}
          </View>

          {/* Progress Section */}
          {showProgress && userProgress && (
            <View style={{ marginBottom: theme.spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.xs }}>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: 'semibold',
                    color: theme.colors.text,
                  }}
                >
                  Progress
                </Text>
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: isCompleted ? theme.colors.success : theme.colors.textSecondary,
                  }}
                >
                  {userProgress.currentValue} / {userProgress.targetValue}
                </Text>
              </View>
              <View
                style={{
                  height: 8,
                  backgroundColor: theme.colors.surfaceDark,
                  borderRadius: 4,
                  marginBottom: 4,
                }}
              >
                <View
                  style={{
                    height: '100%',
                    width: `${progress}%`,
                    backgroundColor: isCompleted ? theme.colors.success : theme.colors.primary,
                    borderRadius: 4,
                  }}
                />
              </View>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: theme.colors.textSecondary,
                  textAlign: 'right',
                }}
              >
                {progress}% complete
              </Text>
            </View>
          )}

          {/* Rewards Section */}
          {showRewards && challenge.rewards && challenge.rewards.length > 0 && (
            <View style={{ marginBottom: theme.spacing.md }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  fontWeight: 'semibold',
                  color: theme.colors.text,
                  marginBottom: theme.spacing.xs,
                }}
              >
                Rewards
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {challenge.rewards.slice(0, 3).map((reward, index) => (
                  <View
                    key={index}
                    style={{
                      backgroundColor: theme.colors.surfaceDark,
                      paddingHorizontal: theme.spacing.sm,
                      paddingVertical: 2,
                      borderRadius: theme.borderRadius.sm,
                      marginRight: theme.spacing.xs,
                      marginBottom: theme.spacing.xs,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: theme.typography.fontSize.xs,
                        color: theme.colors.textSecondary,
                      }}
                    >
                      {reward.type === 'xp' ? '⭐' : reward.type === 'badge' ? '🏆' : '🎁'} {reward.name}
                    </Text>
                  </View>
                ))}
                {challenge.rewards.length > 3 && (
                  <Text
                    style={{
                      fontSize: theme.typography.fontSize.xs,
                      color: theme.colors.textSecondary,
                      marginBottom: theme.spacing.xs,
                    }}
                  >
                    +{challenge.rewards.length - 3} more
                  </Text>
                )}
              </View>
            </View>
          )}

          {/* Tags */}
          {challenge.metadata.tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: theme.spacing.md }}>
              {challenge.metadata.tags.map((tag, index) => (
                <View
                  key={index}
                  style={{
                    backgroundColor: theme.colors.surfaceDark,
                    paddingHorizontal: theme.spacing.sm,
                    paddingVertical: 2,
                    borderRadius: theme.borderRadius.sm,
                    marginRight: theme.spacing.xs,
                    marginBottom: theme.spacing.xs,
                  }}
                >
                  <Text
                    style={{
                      fontSize: theme.typography.fontSize.xs,
                      color: theme.colors.textSecondary,
                    }}
                  >
                    #{tag}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Action Button */}
          {onJoin && isActive && !userProgress && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                onJoin(challenge);
              }}
              style={{
                backgroundColor: theme.colors.primary,
                paddingVertical: theme.spacing.sm,
                paddingHorizontal: theme.spacing.md,
                borderRadius: theme.borderRadius.md,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: theme.typography.fontSize.sm,
                }}
              >
                Join Challenge
              </Text>
            </TouchableOpacity>
          )}

          {userProgress && (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.sm,
                  color: isCompleted ? theme.colors.success : theme.colors.textSecondary,
                  fontWeight: isCompleted ? 'semibold' : 'normal',
                }}
              >
                {isCompleted ? '🎉 Completed!' : userProgress.status === 'in_progress' ? 'In Progress' : 'Not Started'}
              </Text>
              {isCompleted && (
                <Text
                  style={{
                    fontSize: theme.typography.fontSize.sm,
                    color: theme.colors.success,
                    fontWeight: 'semibold',
                  }}
                >
                  Rewards Earned!
                </Text>
              )}
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}