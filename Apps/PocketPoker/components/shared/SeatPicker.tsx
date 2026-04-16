import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import type { Seat } from '@/engine';

export type SeatPickerProps = {
  seats: (Seat | null)[];
  myPlayerId: string | null;
  onSitDown: (seatIndex: number) => void;
  dealerSeat: number;
};

export function SeatPicker({ seats, myPlayerId, onSitDown, dealerSeat }: SeatPickerProps) {
  const t = useTheme();
  const mySeat = seats.findIndex((s) => s?.playerId === myPlayerId);

  return (
    <View style={styles.grid}>
      {seats.map((seat, index) => {
        const isEmpty = seat === null;
        const isMe = seat?.playerId === myPlayerId;
        const isDealer = index === dealerSeat;

        return (
          <TouchableOpacity
            key={index}
            disabled={!isEmpty || mySeat >= 0}
            onPress={() => isEmpty && mySeat < 0 && onSitDown(index)}
            accessibilityRole="button"
            accessibilityLabel={isEmpty ? `Take seat ${index + 1}` : seat.displayName}
            style={[
              styles.seat,
              {
                backgroundColor: isEmpty ? t.colors.surfaceElevated : t.colors.surface,
                borderColor: isMe ? t.colors.accent : t.colors.border,
                borderWidth: isMe ? 2 : 1,
              },
            ]}
          >
            {isEmpty ? (
              <Text style={{ color: t.colors.textSubtle, fontSize: 12 }}>Seat {index + 1}</Text>
            ) : (
              <>
                <View style={[styles.avatar, { backgroundColor: seat.color }]}>
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>
                    {seat.displayName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text style={{ color: t.colors.text, fontSize: 12, fontWeight: '600' }} numberOfLines={1}>
                  {seat.displayName}
                </Text>
                {isDealer && (
                  <Text style={[styles.dealerBadge, { backgroundColor: t.colors.warning }]}>D</Text>
                )}
              </>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  seat: {
    width: 80,
    height: 80,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    position: 'relative',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dealerBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    color: '#000',
  },
});
