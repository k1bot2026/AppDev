export const typography = {
  display: { fontSize: 44, lineHeight: 48, fontWeight: '900' as const, letterSpacing: -0.5 },
  heading1: { fontSize: 32, lineHeight: 40, fontWeight: '800' as const },
  heading2: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
  heading3: { fontSize: 20, lineHeight: 28, fontWeight: '600' as const },
  bodyLarge: { fontSize: 18, lineHeight: 26, fontWeight: '500' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const, letterSpacing: 0.2 },
  mono: { fontSize: 16, lineHeight: 24, fontFamily: 'Courier', fontWeight: '600' as const },
  pot: { fontSize: 28, lineHeight: 32, fontWeight: '900' as const, letterSpacing: -0.3 },
} as const;

export type TypographyToken = keyof typeof typography;
