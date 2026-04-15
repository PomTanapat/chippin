import { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { Card } from '../../src/components/ui/Card';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { api } from '../../src/lib/api';
import { useQueryClient } from '@tanstack/react-query';

interface BillPreview {
  id: string;
  title: string | null;
  total_amount: number | null;
  currency: string;
  place_name: string | null;
  emoji: string;
  host_name: string | null;
  member_count: number;
}

export default function JoinBillScreen() {
  const queryClient = useQueryClient();

  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<BillPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [joining, setJoining] = useState(false);

  const lookupCode = async () => {
    const cleaned = code.toUpperCase().trim();
    if (cleaned.length < 6) {
      Alert.alert('Invalid code', 'Enter the full 6-character code (e.g. BKR-472).');
      return;
    }

    setLoading(true);
    try {
      const data = await api.get<BillPreview>(`/bills/preview/${cleaned}`);
      setPreview(data);
    } catch (err: any) {
      Alert.alert('Code not found', err.message ?? 'This code is invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  const joinBill = async () => {
    if (!preview) return;

    setJoining(true);
    try {
      const bill = await api.post<{ id: string }>('/bills/join', {
        code: code.toUpperCase().trim(),
      });

      queryClient.invalidateQueries({ queryKey: ['bills'] });
      router.replace(`/bill/${bill.id}`);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setJoining(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text preset="title">Join a Bill</Text>
          <Text preset="body" color={colors.textSecondary}>
            Enter the 6-character invite code.
          </Text>
        </View>

        <Input
          label="Invite code"
          placeholder="BKR-472"
          value={code}
          onChangeText={setCode}
          autoCapitalize="characters"
          autoFocus
          maxLength={7}
        />

        {!preview ? (
          <Button
            title="Look up"
            variant="primary"
            fullWidth
            loading={loading}
            onPress={lookupCode}
          />
        ) : (
          <>
            <Card style={styles.preview}>
              <Text style={styles.previewEmoji}>{preview.emoji ?? '🍜'}</Text>
              <Text preset="heading">
                {preview.title || preview.place_name || 'Untitled bill'}
              </Text>
              <Text preset="body" color={colors.goldVivid}>
                {preview.currency} {Number(preview.total_amount).toLocaleString()}
              </Text>
              {preview.host_name && (
                <Text preset="caption" color={colors.textTertiary}>
                  Hosted by {preview.host_name} · {preview.member_count} members
                </Text>
              )}
            </Card>

            <Button
              title="Join this bill"
              variant="primary"
              fullWidth
              loading={joining}
              onPress={joinBill}
            />
          </>
        )}

        <Button
          title="Cancel"
          variant="ghost"
          onPress={() => router.back()}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing['3xl'],
    gap: spacing.xl,
  },
  header: {
    gap: spacing.sm,
  },
  preview: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  previewEmoji: { fontSize: 48 },
});
