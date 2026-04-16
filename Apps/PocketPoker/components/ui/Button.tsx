import { Pressable, Text, StyleSheet, type PressableProps } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';

export type ButtonProps = Omit<PressableProps, 'onPress' | 'children'> & {
  label: string;
  onPress?: () => void;
  kind?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  haptic?: 'light' | 'medium' | 'heavy' | false;
};

export function Button({
  label,
  onPress,
  kind = 'primary',
  size = 'md',
  fullWidth,
  haptic = 'light',
  disabled,
  ...rest
}: ButtonProps) {
  const t = useTheme();
  const bg =
    kind === 'primary' ? t.colors.accent :
    kind === 'danger' ? t.colors.danger :
    kind === 'secondary' ? t.colors.surfaceElevated :
    'transparent';
  const fg =
    kind === 'primary' ? t.colors.textInverse :
    kind === 'danger' ? '#FFFFFF' :
    t.colors.text;
  const pad = size === 'sm' ? t.spacing.sm : size === 'lg' ? t.spacing.xl : t.spacing.lg;
  const height = size === 'sm' ? 36 : size === 'lg' ? 56 : 48;

  const handlePress = () => {
    if (haptic) {
      Haptics.impactAsync(
        haptic === 'heavy' ? Haptics.ImpactFeedbackStyle.Heavy :
        haptic === 'medium' ? Haptics.ImpactFeedbackStyle.Medium :
        Haptics.ImpactFeedbackStyle.Light,
      );
    }
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          paddingHorizontal: pad,
          height,
          borderRadius: t.radii.lg,
          opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
          alignSelf: fullWidth ? 'stretch' : 'center',
        },
      ]}
      {...rest}
    >
      <Text style={[styles.text, { color: fg }, { fontWeight: '800' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  text: { letterSpacing: 0.3 },
});
