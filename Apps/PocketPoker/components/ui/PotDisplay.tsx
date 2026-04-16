import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export function PotDisplay({ amount }: { amount: number }) {
  const t = useTheme();
  return (
    <View accessibilityLabel={`Pot ${amount}`}>
      <Text style={{ color: t.colors.textMuted, fontSize: 12, textAlign: 'center' }}>POT</Text>
      <Text style={{ color: t.colors.accent, fontSize: 28, fontWeight: '900', textAlign: 'center' }}>
        {amount.toLocaleString()}
      </Text>
    </View>
  );
}
