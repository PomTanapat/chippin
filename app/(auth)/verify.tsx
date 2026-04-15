import { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing, radii } from '../../src/theme/spacing';
import { fontFamily, fontSize } from '../../src/theme/typography';
import { useAuthStore } from '../../src/stores/authStore';

const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 60;

export default function VerifyScreen() {
  const { destination } = useLocalSearchParams<{
    destination: string;
  }>();

  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);
  const inputs = useRef<(TextInput | null)[]>([]);
  const verifyOTP = useAuthStore((s) => s.verifyOTP);
  const sendOTP = useAuthStore((s) => s.sendOTP);

  // Cooldown timer for resend
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleDigitChange = (text: string, index: number) => {
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);

    // Auto-advance to next input
    if (digit && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits filled
    if (digit && index === CODE_LENGTH - 1) {
      const fullCode = newCode.join('');
      if (fullCode.length === CODE_LENGTH) {
        verifyCode(fullCode);
      }
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const verifyCode = async (otp: string) => {
    setLoading(true);
    try {
      await verifyOTP(otp, destination!);

      // Auth state change in authStore will trigger redirect in _layout
    } catch (err: any) {
      Alert.alert('Invalid code', err.message ?? 'Please try again.');
      setCode(Array(CODE_LENGTH).fill(''));
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setCooldown(RESEND_COOLDOWN);

    try {
      await sendOTP(destination!);
      Alert.alert('Code sent', 'A new code has been sent.');
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not resend code.');
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text preset="title">Enter code</Text>
          <Text preset="body" color={colors.textSecondary}>
            We sent a {CODE_LENGTH}-digit code to{'\n'}
            <Text preset="body" color={colors.textPrimary}>
              {destination}
            </Text>
          </Text>
        </View>

        <View style={styles.codeRow}>
          {code.map((digit, i) => (
            <TextInput
              key={i}
              ref={(ref) => { inputs.current[i] = ref; }}
              style={[
                styles.codeInput,
                digit ? styles.codeInputFilled : null,
              ]}
              value={digit}
              onChangeText={(text) => handleDigitChange(text, i)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent.key, i)
              }
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
              autoFocus={i === 0}
            />
          ))}
        </View>

        {loading && (
          <Text preset="label" color={colors.textTertiary} style={styles.verifying}>
            Verifying...
          </Text>
        )}

        <Button
          title={
            cooldown > 0
              ? `Resend code (${cooldown}s)`
              : 'Resend code'
          }
          variant="ghost"
          disabled={cooldown > 0}
          onPress={handleResend}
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
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  codeInput: {
    width: 48,
    height: 56,
    backgroundColor: colors.surface2,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.surface3,
    textAlign: 'center',
    fontFamily: fontFamily.displayBold,
    fontSize: fontSize.xl,
    color: colors.textPrimary,
  },
  codeInputFilled: {
    borderColor: colors.goldSoft,
  },
  verifying: {
    textAlign: 'center',
  },
});
