import { View, StyleSheet } from 'react-native';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

export default function StoryScreen() {
  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <Text preset="title">My Story</Text>
        <Text preset="body" color={colors.textSecondary}>
          Your bill-splitting timeline will appear here.
        </Text>
        <Text style={styles.emoji}>📖</Text>
        <Text preset="caption" color={colors.textTertiary} style={styles.hint}>
          Coming in Phase 2
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing['2xl'],
    gap: spacing.md,
  },
  emoji: {
    fontSize: 48,
    alignSelf: 'center',
    marginTop: spacing['3xl'],
  },
  hint: {
    textAlign: 'center',
  },
});
