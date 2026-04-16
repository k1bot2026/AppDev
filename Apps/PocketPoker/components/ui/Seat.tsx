import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { ChipStack } from './ChipStack';
import type { Seat } from '@/engine';

export type SeatViewProps = {
  seat: Seat | null;
  isDealer: boolean;
  isSB: boolean;
  isBB: boolean;
  isActing: boolean;
  layout?: 'compact' | 'full';
};

export function SeatView({ seat, isDealer, isSB, isBB, isActing, layout = 'compact' }: SeatViewProps) {
  const t = useTheme();

  if (!seat) {
    return (
      <View style={[styles.container, styles.empty, { borderColor: t.colors.border }]}>
        <Text style={{ color: t.colors.textSubtle, fontSize: 12 }}>Empty</Text>
      </View>
    );
  }

  const initial = seat.displayName.charAt(0).toUpperCase();
  const isFolded = seat.status === 'folded';

  return (
    <View
      style={[
        styles.container,
        { borderColor: isActing ? t.colors.accent : t.colors.border, borderWidth: isActing ? 2 : 1 },
        isFolded && { opacity: 0.4 },
      ]}
      accessibilityLabel={`Seat ${seat.seatIndex} ${seat.displayName}`}
    >
      {/* Avatar */}
      <View style={[styles.avatar, { backgroundColor: seat.color }]}>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>{initial}</Text>
      </View>

      {/* Badges */}
      <View style={styles.badges}>
        {isDealer && <Text style={[styles.badge, { backgroundColor: t.colors.warning, color: '#000' }]}>D</Text>}
        {isSB && <Text style={[styles.badge, { backgroundColor: t.colors.info, color: '#fff' }]}>SB</Text>}
        {isBB && <Text style={[styles.badge, { backgroundColor: t.colors.success, color: '#fff' }]}>BB</Text>}
      </View>

      <Text style={[styles.name, { color: t.colors.text }]} numberOfLines={1}>{seat.displayName}</Text>

      {layout === 'full' && (
        <ChipStack amount={seat.stack} size="sm" />
      )}

      {seat.currentBet > 0 && (
        <View style={styles.betChip}>
          <ChipStack amount={seat.currentBet} size="sm" tone="highlight" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
    gap: 4,
    minWidth: 80,
  },
  empty: {
    minWidth: 80,
    minHeight: 60,
    justifyContent: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badges: {
    flexDirection: 'row',
    gap: 2,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  badge: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    maxWidth: 70,
    textAlign: 'center',
  },
  betChip: {
    position: 'absolute',
    bottom: -14,
  },
});
