/**
 * Chippin Design Tokens — Spacing & Radii
 *
 * 4pt base scale matching prototype's --sp-* variables.
 * Semantic names for readability; numeric values in points (RN units).
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
  '5xl': 96,
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 22,
  full: 999,
} as const;

export type SpacingName = keyof typeof spacing;
export type RadiiName = keyof typeof radii;
