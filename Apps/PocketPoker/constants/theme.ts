import { palette } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { radii } from './radii';
import { motion } from './motion';

export const theme = {
  colors: {
    background: palette.black,
    surface: palette.surface,
    surfaceElevated: palette.surfaceElevated,
    border: palette.border,
    borderStrong: palette.borderStrong,
    text: palette.text,
    textMuted: palette.textMuted,
    textSubtle: palette.textSubtle,
    textInverse: palette.textInverse,
    accent: palette.accent,
    success: palette.success,
    warning: palette.warning,
    danger: palette.danger,
    info: palette.info,
    felt: palette.felt,
    feltHighlight: palette.feltHighlight,
    overlayScrim: palette.overlayScrim,
    overlaySoft: palette.overlaySoft,
    suits: {
      hearts: palette.suitRed,
      diamonds: palette.suitOrange,
      spades: palette.text,
      clubs: palette.text,
    },
    chips: {
      1: palette.chip1,
      5: palette.chip5,
      25: palette.chip25,
      100: palette.chip100,
      500: palette.chip500,
      1000: palette.chip1000,
    },
  },
  typography,
  spacing,
  radii,
  motion,
} as const;

export type Theme = typeof theme;
