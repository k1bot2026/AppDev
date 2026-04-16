import { View, Text } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/Button';

export default function Home() {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, padding: t.spacing['2xl'], justifyContent: 'center', gap: t.spacing['2xl'] }}>
        <Text style={{ color: t.colors.text, textAlign: 'center', fontSize: 48, fontWeight: '900' }}>
          PocketPoker
        </Text>
        <Text style={{ color: t.colors.textMuted, textAlign: 'center', fontSize: 18 }}>
          Your phone is the chips.
        </Text>
        <View style={{ gap: t.spacing.lg }}>
          <Link href="/host/new" asChild>
            <Button label="Host Game" fullWidth size="lg" />
          </Link>
          <Link href="/join" asChild>
            <Button label="Join Game" kind="secondary" fullWidth size="lg" />
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}
