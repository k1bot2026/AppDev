import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { SeatView } from '@/components/ui/Seat';
import type { GameState } from '@/engine';

export type FeltLayoutProps = {
  gameState: GameState;
};

export function FeltLayout({ gameState }: FeltLayoutProps) {
  const t = useTheme();
  const { seats, dealerSeat, smallBlindSeat, bigBlindSeat, actingSeat } = gameState;

  return (
    <View style={[styles.felt, { backgroundColor: t.colors.felt, borderColor: t.colors.border }]}>
      <View style={styles.topRow}>
        {[0, 1, 2, 3].map((i) => (
          <SeatView
            key={i}
            seat={seats[i] ?? null}
            isDealer={i === dealerSeat}
            isSB={i === smallBlindSeat}
            isBB={i === bigBlindSeat}
            isActing={i === actingSeat}
            layout="compact"
          />
        ))}
      </View>
      <View style={styles.sideRows}>
        <View style={styles.leftCol}>
          {[7, 6].map((i) => (
            <SeatView
              key={i}
              seat={seats[i] ?? null}
              isDealer={i === dealerSeat}
              isSB={i === smallBlindSeat}
              isBB={i === bigBlindSeat}
              isActing={i === actingSeat}
              layout="compact"
            />
          ))}
        </View>
        <View style={styles.center} />
        <View style={styles.rightCol}>
          {[4, 5].map((i) => (
            <SeatView
              key={i}
              seat={seats[i] ?? null}
              isDealer={i === dealerSeat}
              isSB={i === smallBlindSeat}
              isBB={i === bigBlindSeat}
              isActing={i === actingSeat}
              layout="compact"
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  felt: {
    flex: 1,
    borderRadius: 24,
    borderWidth: 2,
    padding: 16,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  sideRows: {
    flex: 1,
    flexDirection: 'row',
  },
  leftCol: {
    gap: 8,
    justifyContent: 'center',
  },
  center: {
    flex: 1,
  },
  rightCol: {
    gap: 8,
    justifyContent: 'center',
  },
});
