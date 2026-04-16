import { useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { loadStats, type Stats } from '@/services/stats';

export default function StatsScreen() {
  const t = useTheme();
  const [stats, setStats] = useState<Stats | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadStats().then(setStats).catch(() => {});
    }, []),
  );

  const winRate = stats && stats.handsPlayed > 0
    ? ((stats.handsWon / stats.handsPlayed) * 100).toFixed(1)
    : '—';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, padding: t.spacing['2xl'] }}>
        <Text style={{ color: t.colors.text, fontSize: 28, fontWeight: '900', marginBottom: t.spacing.xl }}>
          Stats
        </Text>
        {stats ? (
          <View style={{ gap: t.spacing.md }}>
            <StatRow label="Hands Played" value={String(stats.handsPlayed)} theme={t} />
            <StatRow label="Hands Won" value={String(stats.handsWon)} theme={t} />
            <StatRow label="Win Rate" value={`${winRate}%`} theme={t} />
            <StatRow label="Biggest Pot" value={stats.biggestPot.toLocaleString()} theme={t} />
            <StatRow label="Total Pot Won" value={stats.totalPotWon.toLocaleString()} theme={t} />
            <StatRow label="Games Played" value={String(stats.gamesPlayed)} theme={t} />
          </View>
        ) : (
          <Text style={{ color: t.colors.textMuted }}>Loading...</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

function StatRow({ label, value, theme: t }: { label: string; value: string; theme: any }) {
  return (
    <View style={styles.row}>
      <Text style={{ color: t.colors.textMuted, fontSize: 14 }}>{label}</Text>
      <Text style={{ color: t.colors.text, fontSize: 18, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
