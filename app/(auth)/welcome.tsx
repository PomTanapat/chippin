import { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Dimensions,
  ViewToken,
} from 'react-native';
import { router } from 'expo-router';
import { ScreenWrapper } from '../../src/components/ui/ScreenWrapper';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

const { width } = Dimensions.get('window');

const slides = [
  {
    emoji: '📸',
    title: 'Snap the receipt',
    body: 'Host takes a photo as proof.\nNo OCR, no fuss — just visual reference.',
  },
  {
    emoji: '💰',
    title: 'Everyone picks their share',
    body: 'Each person chooses how much to pay.\nGenerous? Pay more. Tight? Pay less.',
  },
  {
    emoji: '⚡',
    title: 'Done before the card machine arrives',
    body: 'Real-time splitting. No chasing.\nThe host pays the remainder.',
  },
];

export default function WelcomeScreen() {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    }
  ).current;

  const goToLogin = () => router.replace('/(auth)/login');

  const handleNext = () => {
    if (activeIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1 });
    } else {
      goToLogin();
    }
  };

  return (
    <ScreenWrapper padded={false}>
      <View style={styles.skip}>
        <Button title="Skip" variant="ghost" onPress={goToLogin} />
      </View>

      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text preset="title" style={styles.slideTitle}>
              {item.title}
            </Text>
            <Text preset="body" color={colors.textSecondary} style={styles.slideBody}>
              {item.body}
            </Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>

        <Button
          title={activeIndex === slides.length - 1 ? "Let's go" : 'Next'}
          variant="primary"
          fullWidth
          onPress={handleNext}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  skip: {
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing['2xl'],
  },
  emoji: {
    fontSize: 72,
    marginBottom: spacing.xl,
  },
  slideTitle: {
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  slideBody: {
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
    gap: spacing.xl,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surface3,
  },
  dotActive: {
    backgroundColor: colors.goldVivid,
    width: 24,
  },
});
