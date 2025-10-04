import React from 'react';
import { View, TouchableOpacity, Text, Animated } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  activeIcon?: string;
}

interface BottomNavigationProps {
  items: NavItem[];
  activeItem: string;
  onItemPress: (itemId: string) => void;
  style?: any;
}

export function BottomNavigation({
  items,
  activeItem,
  onItemPress,
  style,
}: BottomNavigationProps) {
  const { theme } = useTheme();

  const getIcon = (item: NavItem, isActive: boolean) => {
    // Simple emoji icons for now - can be replaced with proper icon library later
    const iconMap: Record<string, string> = {
      home: isActive ? '🏠' : '🏠',
      team: isActive ? '👥' : '👥',
      train: isActive ? '⚽' : '⚽',
      stats: isActive ? '📊' : '📊',
      profile: isActive ? '👤' : '👤',
    };

    return iconMap[item.icon] || item.icon;
  };

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          paddingBottom: theme.spacing.sm, // Safe area for mobile
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: 'row',
          height: 64, // Fixed height for bottom nav
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingHorizontal: theme.spacing.md,
        }}
      >
        {items.map((item) => {
          const isActive = activeItem === item.id;

          return (
            <TouchableOpacity
              key={item.id}
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: theme.spacing.sm,
                minHeight: 48, // Touch-friendly minimum
                minWidth: 48,
              }}
              onPress={() => onItemPress(item.id)}
              activeOpacity={0.7}
            >
              <Animated.Text
                style={{
                  fontSize: 24,
                  marginBottom: 4,
                  opacity: isActive ? 1 : 0.6,
                }}
              >
                {getIcon(item, isActive)}
              </Animated.Text>
              <Text
                style={{
                  fontSize: theme.typography.fontSize.xs,
                  color: isActive ? theme.colors.primary : theme.colors.textSecondary,
                  fontWeight: isActive ? theme.typography.fontWeight.semibold : theme.typography.fontWeight.normal,
                  textAlign: 'center',
                }}
              >
                {item.label}
              </Text>
              {isActive && (
                <View
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: '25%',
                    right: '25%',
                    height: 3,
                    backgroundColor: theme.colors.primary,
                    borderRadius: 2,
                  }}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// Predefined navigation items for the soccer app
export const SOCCER_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'team', label: 'Team', icon: 'team' },
  { id: 'train', label: 'Train', icon: 'train' },
  { id: 'stats', label: 'Stats', icon: 'stats' },
  { id: 'profile', label: 'Profile', icon: 'profile' },
];