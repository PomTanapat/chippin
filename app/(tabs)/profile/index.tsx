import { View, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ScreenWrapper } from '../../../src/components/ui/ScreenWrapper';
import { Text } from '../../../src/components/ui/Text';
import { Button } from '../../../src/components/ui/Button';
import { Avatar } from '../../../src/components/ui/Avatar';
import { Card } from '../../../src/components/ui/Card';
import { colors } from '../../../src/theme/colors';
import { spacing } from '../../../src/theme/spacing';
import { useAuthStore } from '../../../src/stores/authStore';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.header}>
          <Avatar
            size={64}
            name={user?.display_name ?? '?'}
            imageUri={user?.avatar_url ?? undefined}
          />
          <View>
            <Text preset="heading">{user?.display_name ?? 'Unknown'}</Text>
            <Text preset="caption" color={colors.textTertiary}>
              {user?.phone_number ?? user?.email ?? ''}
            </Text>
            <Text preset="caption" color={colors.goldMuted}>
              {user?.tier === 'pro' ? 'Pro' : 'Free'} tier
            </Text>
          </View>
        </View>

        <Pressable onPress={() => router.push('/(tabs)/profile/payment')}>
          <Card style={styles.menuItem}>
            <Text preset="body">Payment Info</Text>
            <Text preset="caption" color={colors.textTertiary}>
              PromptPay, bank, QR code
            </Text>
          </Card>
        </Pressable>

        <Button
          title="Sign Out"
          variant="ghost"
          onPress={signOut}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing['2xl'],
    gap: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  menuItem: {
    gap: spacing.xs,
  },
});
