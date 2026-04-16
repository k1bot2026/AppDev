export const palette = {
  // Base surfaces
  black: '#0A0A0A',
  ink: '#111114',
  surface: '#1A1A20',
  surfaceElevated: '#22222B',
  border: '#2E2E38',
  borderStrong: '#3A3A47',

  // Text
  text: '#F5F5F7',
  textMuted: '#A0A0AE',
  textSubtle: '#6B6B78',
  textInverse: '#0A0A0A',

  // Suits
  suitRed: '#F24B4B',
  suitRedDim: '#8B1A1A',
  suitOrange: '#F08A2B',
  suitOrangeDim: '#7A3E0D',
  suitBlack: '#111114',
  suitBlackBg: '#2A2A33',
  suitBlue: '#3C82F6',

  // Semantic
  accent: '#FFD66B',
  accentDim: '#7A6320',
  success: '#3DDC97',
  warning: '#FFB72B',
  danger: '#F24B4B',
  info: '#3C82F6',

  // Chip denominations
  chip1: '#F5F5F7',
  chip5: '#F24B4B',
  chip25: '#3DDC97',
  chip100: '#111114',
  chip500: '#9B59FF',
  chip1000: '#FFD66B',

  // Felt
  felt: '#0E2C1F',
  feltHighlight: '#1C4A35',

  // Overlays
  overlayScrim: 'rgba(0,0,0,0.6)',
  overlaySoft: 'rgba(0,0,0,0.3)',
} as const;

export type PaletteKey = keyof typeof palette;
