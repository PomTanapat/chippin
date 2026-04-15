import { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { useAuthStore } from '../../src/stores/authStore';

export default function SetupNameScreen() {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const setDisplayName = useAuthStore((s) => s.setDisplayName);

  const handleContinue = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      Alert.alert('Too short', 'Name needs at least 2 characters.');
      return;
    }

    setLoading(true);
    try {
      await setDisplayName(trimmed);
      router.replace('/(tabs)');
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not save name.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.emoji}>👋</Text>
          <Text preset="title">What should we call you?</Text>
          <Text preset="body" color={colors.textSecondary}>
            This is how friends will see you on bills.
          </Text>
        </View>

        <Input
          label="Display name"
          placeholder="e.g. Ploy, Mike, Boss"
          value={name}
          onChangeText={setName}
          autoFocus
          maxLength={30}
        />

        <Button
          title="Continue"
          variant="primary"
          fullWidth
          loading={loading}
          disabled={name.trim().length < 2}
          onPress={handleContinue}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing['4xl'],
    gap: spacing.xl,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  emoji: {
    fontSize: 48,
  },
});
