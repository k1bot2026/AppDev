import { View, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/useTheme';
import type { GameState } from '@/engine';

export type ActionBarProps = {
  gameState: GameState;
  myPlayerId: string | null;
  onFold: () => void;
  onCheckOrCall: () => void;
  onRaise: (amount: number) => void;
};

export function ActionBar({ gameState, myPlayerId, onFold, onCheckOrCall, onRaise }: ActionBarProps) {
  const t = useTheme();
  const mySeat = gameState.seats.find((s) => s?.playerId === myPlayerId);

  if (!mySeat) return null;

  const isActing = gameState.seats.findIndex((s) => s?.playerId === myPlayerId) === gameState.actingSeat;
  if (!isActing) return null;

  const canCheck = gameState.currentBet === 0 || mySeat.currentBet >= gameState.currentBet;
  const callAmount = Math.min(gameState.currentBet - mySeat.currentBet, mySeat.stack);

  return (
    <View style={[styles.bar, { backgroundColor: t.colors.surface, borderTopColor: t.colors.border }]}>
      <Button label="Fold" kind="danger" size="sm" onPress={onFold} />
      <Button
        label={canCheck ? 'Check' : `Call ${callAmount}`}
        kind="secondary"
        size="sm"
        onPress={onCheckOrCall}
      />
      <Button
        label="Raise"
        kind="primary"
        size="sm"
        onPress={() => onRaise(gameState.minRaise * 2)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 12,
    borderTopWidth: 1,
    gap: 8,
  },
});
