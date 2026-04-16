export const colors = {
  primary: '#1E40AF',
  secondary: '#475569',
  background: '#FFFFFF',
  surface: '#F8FAFC',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
  onPrimary: '#FFFFFF',
} as const;

export const darkColors = {
  ...colors,
  background: '#0A0A0A',
  surface: '#171717',
  text: '#F8FAFC',
  textMuted: '#A1A1AA',
  border: '#27272A',
} as const;

export type ColorToken = keyof typeof colors;
