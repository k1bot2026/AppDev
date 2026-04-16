import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useGameStore } from '@/stores/gameStore';
import { FeltLayout } from '@/components/shared/FeltLayout';
import { ActionBar } from '@/components/shared/ActionBar';
import { DealerControls } from '@/components/shared/DealerControls';
import { PauseBanner } from '@/components/shared/PauseBanner';
import { PotDisplay } from '@/components/ui/PotDisplay';

export default function TableScreen() {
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

  const isHost = role === 'host';
  const myPlayerId = isHost ? null : assignedPlayerId;
  const isPaused = gameState.phase === 'paused';

  const handleFold = () => {
    if (!myPlayerId) return;
    sendIntent({ kind: 'FOLD', playerId: myPlayerId });
  };

  const handleCheckOrCall = () => {
    if (!myPlayerId) return;
    const mySeat = gameState.seats.find((s) => s?.playerId === myPlayerId);
    if (!mySeat) return;
    const canCheck = gameState.currentBet === 0 || mySeat.currentBet >= gameState.currentBet;
    sendIntent(canCheck ? { kind: 'CHECK', playerId: myPlayerId } : { kind: 'CALL', playerId: myPlayerId });
  };

  const handleRaise = (amount: number) => {
    if (!myPlayerId) return;
    sendIntent({ kind: 'RAISE', playerId: myPlayerId, amount });
  };

  const handleAdvancePhase = () => {
    if (!isHost) return;
    // In physical mode, host advances phases by tapping
    // We find the acting seat for the host
    const hostSeat = gameState.seats.find((s) => s !== null);
    if (!hostSeat) return;
    // Use CHECK as a no-op advance mechanism for all active seats
    const activeSeat = gameState.seats.find((s) => s?.status === 'active');
    if (activeSeat) {
      sendIntent({ kind: 'CHECK', playerId: activeSeat.playerId });
    }
  };

  const handleDeclareWinner = () => {
    if (!isHost) return;
    router.push(`/summary/${gameState.gameId}`);
  };

  const handleResume = () => {
    if (!isHost) return;
    const hostSeat = gameState.seats.find((s) => s !== null);
    if (hostSeat) sendIntent({ kind: 'RESUME', playerId: hostSeat.playerId });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }} edges={['left', 'right', 'bottom']}>
      {/* Header strip */}
      <View style={[styles.header, { backgroundColor: t.colors.surface, borderBottomColor: t.colors.border }]}>
        <Text style={{ color: t.colors.textMuted, fontSize: 12 }}>
          HAND #{gameState.handNumber} · {gameState.phase.toUpperCase()}
        </Text>
        <PotDisplay amount={gameState.pot.main} />
        <Text style={{ color: t.colors.textMuted, fontSize: 12 }}>
          BET {gameState.currentBet}
        </Text>
      </View>

      {/* Pause banner */}
      {isPaused && (
        <PauseBanner reason={gameState.pausedReason} isHost={isHost} onResume={handleResume} />
      )}

      {/* Felt */}
      <View style={{ flex: 1, padding: 16 }}>
        <FeltLayout gameState={gameState} />
      </View>

      {/* Controls */}
      {!isPaused && isHost && (
        <DealerControls
          phase={gameState.phase}
          onAdvancePhase={handleAdvancePhase}
          onDeclareWinner={handleDeclareWinner}
        />
      )}
      {!isPaused && !isHost && (
        <ActionBar
          gameState={gameState}
          myPlayerId={myPlayerId}
          onFold={handleFold}
          onCheckOrCall={handleCheckOrCall}
          onRaise={handleRaise}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
});
