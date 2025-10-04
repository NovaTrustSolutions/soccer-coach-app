import React, { useState } from 'react';
import { View, StyleSheet, Alert, TextInput } from 'react-native';
import { ThemedView, ThemedText, ThemedButton } from '../theme/ThemeProvider';
import { authStore } from '../stores/AuthStore';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const result = await authStore.login(email, password);
      if (!result.success) {
        Alert.alert('Login Failed', result.error || 'Please try again');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText size="xxl" weight="bold" style={styles.title}>
        Soccer Coach
      </ThemedText>

      <View style={styles.form}>
        <ThemedText size="lg" weight="semibold" style={styles.label}>
          Email
        </ThemedText>
        <View style={styles.input}>
          <TextInput
            style={{ padding: 12, fontSize: 16 }}
            onChangeText={setEmail}
            value={email}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <ThemedText size="lg" weight="semibold" style={styles.label}>
          Password
        </ThemedText>
        <View style={styles.input}>
          <TextInput
            style={{ padding: 12, fontSize: 16 }}
            onChangeText={setPassword}
            value={password}
            placeholder="Enter your password"
            secureTextEntry
          />
        </View>

        <ThemedButton
          variant="primary"
          onPress={handleLogin}
          disabled={isLoading}
          style={styles.button}
        >
          {isLoading ? 'Signing In...' : 'Sign In'}
        </ThemedButton>

        <ThemedButton
          variant="outline"
          onPress={() => console.log('Navigate to Register')}
          style={styles.button}
        >
          Create Account
        </ThemedButton>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 32,
  },
  form: {
    marginBottom: 32,
  },
  label: {
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
  },
});