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

export default function LoginScreen() {
  const [phone, setPhone] = useState('+66');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const sendOTP = useAuthStore((s) => s.sendOTP);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);

  const handleSendOTP = async () => {
    const cleaned = phone.replace(/\s/g, '');
    if (cleaned.length < 10) {
      Alert.alert('Invalid number', 'Please enter a valid phone number.');
      return;
    }

    setLoading(true);
    try {
      await sendOTP(cleaned);
      router.push({
        pathname: '/(auth)/verify',
        params: { destination: cleaned },
      });
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Google sign-in failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text preset="title">Welcome to Chippin</Text>
          <Text preset="body" color={colors.textSecondary}>
            Enter your phone number to get started.
          </Text>
        </View>

        <Input
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoFocus
        />

        <Button
          title="Send OTP"
          variant="primary"
          fullWidth
          loading={loading}
          onPress={handleSendOTP}
        />

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text preset="caption" color={colors.textTertiary}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Google Sign In */}
        <Button
          title="Continue with Google"
          variant="secondary"
          fullWidth
          loading={googleLoading}
          onPress={handleGoogleSignIn}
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
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.surface2,
  },
});
