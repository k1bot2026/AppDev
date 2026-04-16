import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/Button';

export type PauseBannerProps = {
  reason?: { type: 'disconnect' | 'manual'; playerIds: string[] };
  isHost: boolean;
  onResume: () => void;
};

export function PauseBanner({ reason, isHost, onResume }: PauseBannerProps) {
  const t = useTheme();

  const message =
    reason?.type === 'disconnect'
      ? `Game paused — a player disconnected`
      : 'Game is paused';

  return (
    <View style={[styles.banner, { backgroundColor: t.colors.warning }]}>
      <Text style={styles.text}>{message}</Text>
      {isHost && (
        <Button label="Resume" kind="primary" size="sm" onPress={onResume} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    gap: 12,
  },
  text: {
    color: '#000',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
});
