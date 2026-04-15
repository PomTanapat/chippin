import { View, StyleSheet, FlatList, Share, Pressable } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Card } from '../../src/components/ui/Card';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing, radii } from '../../src/theme/spacing';
import { useAuthStore } from '../../src/stores/authStore';
import { useBillDetail } from '../../src/hooks/useBills';

export default function BillDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);

  const { data: bill } = useBillDetail(id);

  const members = bill?.members ?? [];
  const isHost = bill?.host_id === user?.id;
  const confirmedTotal = members
    .filter((m) => m.is_confirmed)
    .reduce((sum, m) => sum + (Number(m.amount) || 0), 0);
  const remaining = Number(bill?.total_amount ?? 0) - confirmedTotal;

  const handleShare = async () => {
    if (!bill?.invite_code) return;
    await Share.share({
      message: `Join my bill on Chippin! Use code: ${bill.invite_code}\nhttps://chippin.app/r/${bill.invite_code}`,
    });
  };

  if (!bill) {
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
      <FlatList
        data={members}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            {/* Back button */}
            <Pressable onPress={() => router.back()} style={styles.back}>
              <Text preset="body" color={colors.textTertiary}>← Back</Text>
            </Pressable>

            {/* Bill header */}
            <View style={styles.header}>
              <Text style={styles.emoji}>{bill.emoji ?? '🍜'}</Text>
              <Text preset="title">
                {bill.title || bill.place_name || 'Untitled bill'}
              </Text>
              <Text preset="amountLarge" color={colors.goldVivid}>
                {bill.currency} {Number(bill.total_amount).toLocaleString()}
              </Text>
            </View>

            {/* Invite code */}
            {bill.invite_code && (
              <Card style={styles.codeCard}>
                <Text preset="caption" color={colors.textTertiary}>
                  Invite code
                </Text>
                <Text preset="heading" color={colors.goldVivid}>
                  {bill.invite_code}
                </Text>
                <Button
                  title="Share invite"
                  variant="secondary"
                  onPress={handleShare}
                />
              </Card>
            )}

            {/* Remaining */}
            <Card style={styles.remainingCard}>
              <View style={styles.remainingRow}>
                <View>
                  <Text preset="caption" color={colors.textTertiary}>
                    Confirmed
                  </Text>
                  <Text preset="body" color={colors.greenVivid}>
                    {bill.currency} {confirmedTotal.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.remainingDivider} />
                <View>
                  <Text preset="caption" color={colors.textTertiary}>
                    {isHost ? 'You pay' : 'Host pays'}
                  </Text>
                  <Text preset="body" color={colors.coralVivid}>
                    {bill.currency} {remaining.toLocaleString()}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Members header */}
            <Text preset="label" color={colors.textTertiary} style={styles.sectionTitle}>
              Members ({members.length})
            </Text>
          </>
        }
        renderItem={({ item }) => (
          <Card style={styles.memberCard}>
            <View style={styles.memberRow}>
              <Avatar
                size={36}
                name={item.display_name}
                emoji={item.is_host ? '👑' : undefined}
              />
              <View style={styles.memberInfo}>
                <Text preset="label">
                  {item.display_name}
                  {item.is_host ? ' (host)' : ''}
                  {item.is_guest ? ' (guest)' : ''}
                </Text>
                <Text preset="caption" color={colors.textTertiary}>
                  {item.is_confirmed
                    ? `Confirmed ${item.amount ? `${bill.currency} ${Number(item.amount).toLocaleString()}` : ''}`
                    : 'Waiting...'}
                </Text>
              </View>
              {item.is_confirmed && (
                <Text preset="label" color={colors.greenVivid}>✓</Text>
              )}
            </View>
          </Card>
        )}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    gap: spacing.md,
    paddingBottom: spacing['3xl'],
  },
  back: {
    paddingVertical: spacing.sm,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  emoji: { fontSize: 48 },
  codeCard: {
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.goldSurface,
  },
  remainingCard: {
    gap: spacing.sm,
  },
  remainingRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  remainingDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.surface3,
  },
  sectionTitle: {
    marginTop: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  memberCard: {
    padding: spacing.md,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
});
