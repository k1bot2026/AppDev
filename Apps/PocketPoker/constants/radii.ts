export const radii = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  pill: 999,
  card: 14,
  chip: 999,
} as const;

export type RadiusToken = keyof typeof radii;
