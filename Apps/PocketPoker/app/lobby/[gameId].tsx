import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useGameStore } from '@/stores/gameStore';
import { SeatPicker } from '@/components/shared/SeatPicker';
import { Button } from '@/components/ui/Button';

export default function LobbyScreen() {
  const t = useTheme();
  const router = useRouter();
  const gameState = useGameStore((s) => s.state);
  const role = useGameStore((s) => s.role);
  const assignedPlayerId = useGameStore((s) => s.assignedPlayerId);
  const sendIntent = useGameStore((s) => s.sendIntent);

  if (!gameState) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: t.colors.textMuted }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  const occupiedSeats = gameState.seats.filter((s) => s !== null).length;
  const canStartHand = role === 'host' && occupiedSeats >= 2;
  const myPlayerId = role === 'host' ? null : assignedPlayerId;

  const handleSitDown = (seatIndex: number) => {
    const playerId = myPlayerId ?? gameState.seats.find(() => false)?.playerId;
    if (!playerId) return;
    sendIntent({ kind: 'SIT_DOWN', playerId, seatIndex });
  };

  const handleStartHand = () => {
    sendIntent({ kind: 'START_HAND' });
    router.push(`/table/${gameState.gameId}`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={{ color: t.colors.text, fontSize: 24, fontWeight: '900' }}>Lobby</Text>
          <Text style={{ color: t.colors.textMuted, fontSize: 14 }}>
            {occupiedSeats}/{gameState.config.maxPlayers} players
          </Text>
        </View>

        <View style={styles.blindsRow}>
          <Text style={{ color: t.colors.textMuted, fontSize: 13 }}>
            Blinds: {gameState.config.blinds.sb}/{gameState.config.blinds.bb}
            {gameState.config.ante > 0 ? ` ante ${gameState.config.ante}` : ''}
          </Text>
          <Text style={{ color: t.colors.textMuted, fontSize: 13 }}>
            Stack: {gameState.config.startingStack.toLocaleString()}
          </Text>
        </View>

        <SeatPicker
          seats={gameState.seats}
          myPlayerId={myPlayerId}
          onSitDown={handleSitDown}
          dealerSeat={gameState.dealerSeat}
        />

        {canStartHand && (
          <View style={{ marginTop: 'auto', paddingTop: 24 }}>
            <Button label="Start Hand" fullWidth size="lg" onPress={handleStartHand} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  blindsRow: {
    flexDirection: 'row',
    gap: 16,
  },
});
