import { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { ScreenWrapper } from '../../../src/components/ui/ScreenWrapper';
import { Text } from '../../../src/components/ui/Text';
import { Button } from '../../../src/components/ui/Button';
import { Input } from '../../../src/components/ui/Input';
import { Card } from '../../../src/components/ui/Card';
import { colors } from '../../../src/theme/colors';
import { spacing, radii } from '../../../src/theme/spacing';
import { api } from '../../../src/lib/api';
import { useAuthStore } from '../../../src/stores/authStore';

interface PaymentInfo {
  id: string;
  user_id: string;
  promptpay_number: string | null;
  bank_name: string | null;
  account_number: string | null;
  qr_code_url: string | null;
}

export default function PaymentInfoScreen() {
  const user = useAuthStore((s) => s.user);
  const [promptpayNumber, setPromptpayNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [qrCodeUri, setQrCodeUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(true);

  // Load existing payment info
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const data = await api.get<PaymentInfo | null>('/users/me/payment');
        if (data) {
          setPromptpayNumber(data.promptpay_number ?? '');
          setBankName(data.bank_name ?? '');
          setAccountNumber(data.account_number ?? '');
          setQrCodeUri(data.qr_code_url ?? null);
        }
      } catch {
        // No payment info yet — that's fine
      }
      setLoadingExisting(false);
    })();
  }, [user]);

  const pickQRCode = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (result.canceled || !result.assets[0]) return;

    // For now, store the local URI. In production, upload to R2 via presigned URL.
    setQrCodeUri(result.assets[0].uri);
  };

  const handleSave = async () => {
    if (!user) return;

    setLoading(true);
    try {
      await api.put('/users/me/payment', {
        promptpay_number: promptpayNumber || null,
        bank_name: bankName || null,
        account_number: accountNumber || null,
        qr_code_url: qrCodeUri,
      });

      Alert.alert('Saved', 'Payment info updated.');
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Could not save.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingExisting) {
    return (
      <ScreenWrapper>
        <View style={styles.loading}>
          <Text preset="body" color={colors.textTertiary}>Loading...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text preset="title">Payment Info</Text>
          <Text preset="body" color={colors.textSecondary}>
            This is what people will see when they need to pay you.
          </Text>
        </View>

        <Input
          label="PromptPay number"
          placeholder="Phone number or Citizen ID"
          value={promptpayNumber}
          onChangeText={setPromptpayNumber}
          keyboardType="phone-pad"
        />

        <Input
          label="Bank name"
          placeholder="e.g. KBank, SCB, Bangkok Bank"
          value={bankName}
          onChangeText={setBankName}
        />

        <Input
          label="Account number"
          placeholder="Bank account number"
          value={accountNumber}
          onChangeText={setAccountNumber}
          keyboardType="number-pad"
        />

        <View style={styles.qrSection}>
          <Text preset="label" color={colors.textSecondary}>
            Payment QR Code (optional)
          </Text>
          {qrCodeUri ? (
            <Image source={{ uri: qrCodeUri }} style={styles.qrImage} />
          ) : (
            <View style={styles.qrPlaceholder}>
              <Text preset="caption" color={colors.textTertiary}>
                No QR code yet
              </Text>
            </View>
          )}
          <Button
            title={qrCodeUri ? 'Change QR Code' : 'Upload QR Code'}
            variant="secondary"
            onPress={pickQRCode}
          />
        </View>

        {/* Preview Card */}
        <Card style={styles.preview}>
          <Text preset="label" color={colors.goldSoft} style={styles.previewLabel}>
            Preview — what debtors will see
          </Text>
          {promptpayNumber ? (
            <View style={styles.previewRow}>
              <Text preset="caption" color={colors.textTertiary}>PromptPay</Text>
              <Text preset="body">{promptpayNumber}</Text>
            </View>
          ) : null}
          {bankName ? (
            <View style={styles.previewRow}>
              <Text preset="caption" color={colors.textTertiary}>{bankName}</Text>
              <Text preset="body">{accountNumber || '—'}</Text>
            </View>
          ) : null}
          {!promptpayNumber && !bankName && (
            <Text preset="caption" color={colors.textTertiary}>
              Fill in your details above to see the preview.
            </Text>
          )}
        </Card>

        <Button
          title="Save"
          variant="primary"
          fullWidth
          loading={loading}
          onPress={handleSave}
        />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    gap: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    gap: spacing.sm,
    paddingTop: spacing.xl,
  },
  qrSection: {
    gap: spacing.md,
  },
  qrImage: {
    width: 160,
    height: 160,
    borderRadius: radii.md,
    alignSelf: 'center',
  },
  qrPlaceholder: {
    width: 160,
    height: 160,
    borderRadius: radii.md,
    backgroundColor: colors.surface2,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  preview: {
    gap: spacing.md,
  },
  previewLabel: {
    marginBottom: spacing.xs,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
