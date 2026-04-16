import { Stack } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';

export default function HostLayout() {
  const t = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: t.colors.surface },
        headerTintColor: t.colors.text,
        headerBackTitle: 'Back',
      }}
    />
  );
}
