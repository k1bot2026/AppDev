import { createContext, useContext } from 'react';

// ============================================================
// Theme Types
// ============================================================

export interface ThemeColors {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;

  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;

  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;

  background: string;
  onBackground: string;

  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;

  outline: string;
  outlineVariant: string;

  success: string;
  warning: string;
  info: string;
}

export interface ThemeSpacing {
  xxs: number;
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  xxxl: number;
}

export interface ThemeRadius {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

export interface ThemeTypography {
  displayLarge: TextStyleDef;
  displayMedium: TextStyleDef;
  displaySmall: TextStyleDef;
  headlineLarge: TextStyleDef;
  headlineMedium: TextStyleDef;
  headlineSmall: TextStyleDef;
  titleLarge: TextStyleDef;
  titleMedium: TextStyleDef;
  titleSmall: TextStyleDef;
  bodyLarge: TextStyleDef;
  bodyMedium: TextStyleDef;
  bodySmall: TextStyleDef;
  labelLarge: TextStyleDef;
  labelMedium: TextStyleDef;
  labelSmall: TextStyleDef;
}

interface TextStyleDef {
  fontSize: number;
  lineHeight: number;
  fontWeight: string;
  letterSpacing?: number;
}

export interface Theme {
  colors: ThemeColors;
  spacing: ThemeSpacing;
  radius: ThemeRadius;
  typography: ThemeTypography;
  isDark: boolean;
}

// ============================================================
// Theme Context
// ============================================================

const ThemeContext = createContext<Theme | null>(null);

export const ThemeProvider = ThemeContext.Provider;

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error(
      'useTheme must be used within a ThemeProvider. ' +
      'Wrap your app root in <ThemeProvider value={theme}>.'
    );
  }
  return theme;
}

// ============================================================
// Default Values (copy and customize per app)
// ============================================================

export const spacing: ThemeSpacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius: ThemeRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const typography: ThemeTypography = {
  displayLarge:  { fontSize: 57, lineHeight: 64, fontWeight: '400', letterSpacing: -0.25 },
  displayMedium: { fontSize: 45, lineHeight: 52, fontWeight: '400' },
  displaySmall:  { fontSize: 36, lineHeight: 44, fontWeight: '400' },
  headlineLarge:  { fontSize: 32, lineHeight: 40, fontWeight: '400' },
  headlineMedium: { fontSize: 28, lineHeight: 36, fontWeight: '400' },
  headlineSmall:  { fontSize: 24, lineHeight: 32, fontWeight: '400' },
  titleLarge:  { fontSize: 22, lineHeight: 28, fontWeight: '500' },
  titleMedium: { fontSize: 16, lineHeight: 24, fontWeight: '500', letterSpacing: 0.15 },
  titleSmall:  { fontSize: 14, lineHeight: 20, fontWeight: '500', letterSpacing: 0.1 },
  bodyLarge:  { fontSize: 16, lineHeight: 24, fontWeight: '400', letterSpacing: 0.5 },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.25 },
  bodySmall:  { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0.4 },
  labelLarge:  { fontSize: 14, lineHeight: 20, fontWeight: '500', letterSpacing: 0.1 },
  labelMedium: { fontSize: 12, lineHeight: 16, fontWeight: '500', letterSpacing: 0.5 },
  labelSmall:  { fontSize: 11, lineHeight: 16, fontWeight: '500', letterSpacing: 0.5 },
};
