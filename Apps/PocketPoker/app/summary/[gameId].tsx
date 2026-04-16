import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useGameStore } from '@/stores/gameStore';
import { Button } from '@/components/ui/Button';

export default function SummaryScreen() {
  const t = useTheme();
  const router = useRouter();
  const gameState = useGameStore((s) => s.state);
  const role = useGameStore((s) => s.role);
  const sendIntent = useGameStore((s) => s.sendIntent);

  if (!gameState) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: t.colors.textMuted }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  // Find the seat to declare winner — this screen is navigated to from DealerControls in showdown
  // Seat selection happens via a simple list
  const activeSeatIndices = gameState.seats
    .map((s, i) => s && s.status !== 'folded' ? i : -1)
    .filter((i) => i >= 0);

  const isHost = role === 'host';

  const handleDeclareWinner = (seatIndex: number) => {
    const hostSeat = gameState.seats.find((s) => s !== null);
    if (!hostSeat) return;
    sendIntent({ kind: 'DECLARE_WINNER', playerId: hostSeat.playerId, winnerSeatIndex: seatIndex });
    router.push(`/table/${gameState.gameId}`);
  };

  const handleNextHand = () => {
    sendIntent({ kind: 'START_HAND' });
    router.push(`/table/${gameState.gameId}`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, padding: 24, gap: 24 }}>
        <Text style={{ color: t.colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center' }}>
          Hand #{gameState.handNumber}
        </Text>

        {isHost && gameState.phase === 'showdown' && (
          <>
            <Text style={{ color: t.colors.textMuted, textAlign: 'center' }}>
              Select the winner:
            </Text>
            <View style={{ gap: 12 }}>
              {activeSeatIndices.map((idx) => {
                const seat = gameState.seats[idx]!;
                return (
                  <Button
                    key={idx}
                    label={`${seat.displayName} (Seat ${idx + 1})`}
                    fullWidth
                    kind="secondary"
                    onPress={() => handleDeclareWinner(idx)}
                  />
                );
              })}
            </View>
          </>
        )}

        {gameState.phase === 'lobby' && (
          <>
            <Text style={{ color: t.colors.textMuted, textAlign: 'center' }}>
              Hand complete.
            </Text>
            {isHost && (
              <Button label="Next Hand" fullWidth size="lg" onPress={handleNextHand} />
            )}
            <Button
              label="Back to Table"
              fullWidth
              kind="ghost"
              onPress={() => router.push(`/table/${gameState.gameId}`)}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
