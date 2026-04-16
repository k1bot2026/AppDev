import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export type ChipStackProps = {
  amount: number;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'neutral' | 'highlight';
};

export function ChipStack({ amount, size = 'md', tone = 'neutral' }: ChipStackProps) {
  const t = useTheme();
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 20 : 14;
  const height = size === 'sm' ? 20 : size === 'lg' ? 36 : 28;
  const bg = tone === 'highlight' ? t.colors.accent : t.colors.surfaceElevated;
  const fg = tone === 'highlight' ? t.colors.textInverse : t.colors.text;

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: bg,
          height,
          paddingHorizontal: height * 0.45,
          borderRadius: height / 2,
        },
      ]}
      accessibilityLabel={`${amount} chips`}
    >
      <Text style={{ color: fg, fontSize, fontWeight: '800' }}>{amount.toLocaleString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
});
