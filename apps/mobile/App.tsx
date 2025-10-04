/**
 * Soccer Coach Mobile App
 * Main entry point for the React Native application
 *
 * @format
 */

import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Navigation
import { AppNavigator } from './src/navigation/AppNavigator';

// Theme and Design System
import { ThemeProvider } from './src/theme/ThemeProvider';
import { SoccerTheme } from './src/theme/SoccerTheme';

// Stores
import { AuthStore } from './src/stores/AuthStore';
import { UserStore } from './src/stores/UserStore';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    // Initialize stores and check authentication
    const initializeApp = async () => {
      try {
        await AuthStore.initialize();
        await UserStore.initialize();
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsReady(true);
      }
    };

    initializeApp();
  }, []);

  if (!isReady) {
    return null; // Or a splash screen
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider theme={SoccerTheme}>
          <NavigationContainer>
            <StatusBar
              barStyle={isDarkMode ? 'light-content' : 'dark-content'}
              backgroundColor={SoccerTheme.colors.background}
            />
            <AppNavigator />
          </NavigationContainer>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
