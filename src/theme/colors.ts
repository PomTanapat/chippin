/**
 * Chippin Design Tokens — Colors
 *
 * Converted from OKLCH (prototype) to hex for React Native.
 * All neutrals are warm-tinted toward gold (hue 85°).
 */

export const colors = {
  // Surfaces — warm-tinted darks
  surface0: '#1C1A16',  // oklch(0.13 0.008 85) — deepest bg
  surface1: '#262319',  // oklch(0.17 0.01 85) — cards
  surface2: '#302C21',  // oklch(0.21 0.012 85) — inputs, elevated
  surface3: '#3D3829',  // oklch(0.26 0.014 85) — borders, dividers

  // Text
  textPrimary: '#EDE8DC',   // oklch(0.93 0.01 85)
  textSecondary: '#9B9283',  // oklch(0.65 0.015 85)
  textTertiary: '#6E6758',   // oklch(0.48 0.012 85)

  // Gold — celebrations, generosity, host
  goldVivid: '#D4A830',    // oklch(0.78 0.16 85)
  goldSoft: '#B08A28',     // oklch(0.68 0.12 85)
  goldMuted: '#6B5D30',    // oklch(0.45 0.06 85)
  goldSurface: '#2E2818',  // oklch(0.22 0.03 85)

  // Green — confirmed, money, success
  greenVivid: '#2DB87A',   // oklch(0.72 0.17 155)
  greenSoft: '#259462',    // oklch(0.62 0.12 155)
  greenMuted: '#1A5A3D',   // oklch(0.38 0.06 155)
  greenSurface: '#132A1F', // oklch(0.20 0.03 155)

  // Coral — action, attention, CTA
  coralVivid: '#E05A3A',   // oklch(0.68 0.18 25)
  coralSoft: '#B84A32',    // oklch(0.58 0.13 25)
  coralMuted: '#6B3528',   // oklch(0.40 0.06 25)
  coralSurface: '#2A1812', // oklch(0.20 0.03 25)

  // Utility
  transparent: 'transparent',
  black: '#0F0E0C',       // oklch(0.08 0.005 85) — body bg
} as const;

export type ColorName = keyof typeof colors;
