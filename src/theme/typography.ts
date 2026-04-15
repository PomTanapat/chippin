/**
 * Chippin Design Tokens — Typography
 *
 * Figtree: body text, labels, UI  (400–800)
 * Anybody: display numbers, amounts, headlines (400, 700, 900)
 *
 * Font sizes converted from prototype's rem scale (base 15px = 0.9375rem).
 */

export const fontFamily = {
  body: 'Figtree_400Regular',
  bodyMedium: 'Figtree_500Medium',
  bodySemiBold: 'Figtree_600SemiBold',
  bodyBold: 'Figtree_700Bold',
  bodyExtraBold: 'Figtree_800ExtraBold',
  display: 'Anybody_400Regular',
  displayBold: 'Anybody_700Bold',
  displayBlack: 'Anybody_900Black',
} as const;

export const fontSize = {
  xs: 11,    // 0.6875rem
  sm: 13,    // 0.8125rem
  base: 15,  // 0.9375rem
  md: 18,    // 1.125rem
  lg: 22,    // 1.375rem
  xl: 28,    // 1.75rem
  '2xl': 36, // 2.25rem
  '3xl': 48, // 3rem
} as const;

export const lineHeight = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
} as const;

/** Pre-composed text presets for the <Text> component */
export const textPresets = {
  title: {
    fontFamily: fontFamily.displayBold,
    fontSize: fontSize.xl,
    lineHeight: lineHeight.tight,
  },
  heading: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.tight,
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    lineHeight: lineHeight.normal,
  },
  label: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal,
  },
  caption: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
  },
  amount: {
    fontFamily: fontFamily.displayBlack,
    fontSize: fontSize['2xl'],
    lineHeight: lineHeight.tight,
  },
  amountLarge: {
    fontFamily: fontFamily.displayBlack,
    fontSize: fontSize['3xl'],
    lineHeight: lineHeight.tight,
  },
} as const;

export type TextPreset = keyof typeof textPresets;
export type FontSizeName = keyof typeof fontSize;
