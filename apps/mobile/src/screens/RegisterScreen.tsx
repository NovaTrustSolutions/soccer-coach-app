import React, { useState } from 'react';
import { View, StyleSheet, Alert, TextInput } from 'react-native';
import { ThemedView, ThemedText, ThemedButton } from '../theme/ThemeProvider';
import { authStore } from '../stores/AuthStore';

export function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'coach' | 'player' | 'parent'>('player');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !name) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const result = await authStore.register({
        email,
        password,
        name,
        role,
      });

      if (!result.success) {
        Alert.alert('Registration Failed', result.error || 'Please try again');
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
        Create Account
      </ThemedText>

      <View style={styles.form}>
        <ThemedText size="lg" weight="semibold" style={styles.label}>
          Full Name
        </ThemedText>
        <View style={styles.input}>
          <TextInput
            style={{ padding: 12, fontSize: 16 }}
            onChangeText={setName}
            value={name}
            placeholder="Enter your full name"
          />
        </View>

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

        <ThemedText size="lg" weight="semibold" style={styles.label}>
          Role
        </ThemedText>
        <View style={styles.roleContainer}>
          {(['coach', 'player', 'parent'] as const).map((roleOption) => (
            <ThemedButton
              key={roleOption}
              variant={role === roleOption ? 'primary' : 'outline'}
              size="sm"
              onPress={() => setRole(roleOption)}
              style={styles.roleButton}
            >
              {roleOption.charAt(0).toUpperCase() + roleOption.slice(1)}
            </ThemedButton>
          ))}
        </View>

        <ThemedButton
          variant="primary"
          onPress={handleRegister}
          disabled={isLoading}
          style={styles.button}
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </ThemedButton>

        <ThemedButton
          variant="outline"
          onPress={() => console.log('Navigate back to Login')}
          style={styles.button}
        >
          Back to Sign In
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
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  roleButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  button: {
    marginTop: 16,
  },
});