import { Pressable, View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Card } from './ui/Card';
import { Text } from './ui/Text';
import { Avatar } from './ui/Avatar';
import { colors } from '../theme/colors';
import { spacing, radii } from '../theme/spacing';
import type { BillListItem } from '../hooks/useBills';

interface BillCardProps {
  bill: BillListItem;
}

const statusColors: Record<string, string> = {
  open: colors.goldSoft,
  splitting: colors.coralVivid,
  settled: colors.greenVivid,
  cancelled: colors.textTertiary,
};

export function BillCard({ bill }: BillCardProps) {
  const memberCount = bill.member_count ?? 0;
  const statusColor = statusColors[bill.status] ?? colors.textTertiary;

  return (
    <Pressable onPress={() => router.push(`/bill/${bill.id}`)}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <Avatar emoji={bill.emoji ?? '🍜'} size={44} />
          <View style={styles.info}>
            <Text preset="label" numberOfLines={1}>
              {bill.title || bill.place_name || 'Untitled bill'}
            </Text>
            <Text preset="caption" color={colors.textTertiary}>
              {memberCount} {memberCount === 1 ? 'person' : 'people'} · {bill.currency}{' '}
              {Number(bill.total_amount).toLocaleString()}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: statusColor + '22' }]}>
            <Text preset="caption" color={statusColor}>
              {bill.status}
            </Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
});
