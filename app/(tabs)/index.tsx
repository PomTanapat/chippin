import { View, StyleSheet, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Card } from '../../src/components/ui/Card';
import { Avatar } from '../../src/components/ui/Avatar';
import { BillCard } from '../../src/components/BillCard';
import { colors } from '../../src/theme/colors';
import { spacing, radii } from '../../src/theme/spacing';
import { useAuthStore } from '../../src/stores/authStore';
import { useActiveBills } from '../../src/hooks/useBills';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const { data: bills, isLoading, refetch } = useActiveBills();

  return (
    <ScreenWrapper>
      <FlatList
        data={bills ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <BillCard bill={item} />}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={isLoading}
        ListHeaderComponent={
          <>
            {/* Greeting */}
            <View style={styles.greeting}>
              <View style={styles.greetingText}>
                <Text preset="body" color={colors.textSecondary}>
                  {getGreeting()},
                </Text>
                <Text preset="heading">
                  {user?.display_name ?? 'Friend'}
                </Text>
              </View>
              <Avatar
                size={44}
                name={user?.display_name ?? '?'}
                imageUri={user?.avatar_url ?? undefined}
              />
            </View>

            {/* Who Owes Me banner */}
            <Card style={styles.owedBanner}>
              <Text preset="caption" color={colors.goldSoft}>
                People owe you
              </Text>
              <Text preset="amount" color={colors.goldVivid}>
                ฿{(bills ?? []).reduce((sum, b) => sum + (b.total_amount ?? 0), 0).toLocaleString()}
              </Text>
              <Text preset="caption" color={colors.textTertiary}>
                Across {bills?.length ?? 0} active bill{(bills?.length ?? 0) !== 1 ? 's' : ''}
              </Text>
            </Card>

            {/* Section header */}
            <Text preset="label" color={colors.textTertiary} style={styles.sectionTitle}>
              Active Bills
            </Text>
          </>
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🍽️</Text>
              <Text preset="body" color={colors.textTertiary} style={styles.emptyText}>
                No bills yet.{'\n'}Tap + to create your first one.
              </Text>
            </View>
          ) : null
        }
      />

      {/* FAB — Create Bill */}
      <Pressable
        style={styles.fab}
        onPress={() => router.push('/bill/create')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: spacing['4xl'],
    gap: spacing.sm,
  },
  greeting: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  greetingText: {
    gap: 2,
  },
  owedBanner: {
    backgroundColor: colors.goldSurface,
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  empty: {
    alignItems: 'center',
    paddingTop: spacing['3xl'],
    gap: spacing.md,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 24,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.coralVivid,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: colors.coralVivid,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabIcon: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '300',
    marginTop: -2,
  },
});
