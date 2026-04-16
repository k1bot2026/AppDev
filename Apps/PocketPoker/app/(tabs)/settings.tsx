import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';

export default function SettingsScreen() {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, padding: t.spacing['2xl'], justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: t.colors.text, fontSize: 24, fontWeight: '700' }}>Settings</Text>
        <Text style={{ color: t.colors.textMuted, marginTop: t.spacing.md }}>Coming soon</Text>
      </View>
    </SafeAreaView>
  );
}
