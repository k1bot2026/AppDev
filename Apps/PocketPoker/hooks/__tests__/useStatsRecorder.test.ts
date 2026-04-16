jest.mock('@/services/stats', () => ({
  recordHand: jest.fn().mockResolvedValue(undefined),
  recordGameStarted: jest.fn().mockResolvedValue(undefined),
}));

import { renderHook } from '@testing-library/react-native';
import { useGameStore } from '@/stores/gameStore';
import { useStatsRecorder } from '../useStatsRecorder';
import { recordHand } from '@/services/stats';
import type { GameState } from '@/engine';

function makeState(handNumber: number, stacks: number[]): GameState {
  return {
    phase: 'lobby',
    handNumber,
    seats: stacks.map((stack, i) => ({
      seatIndex: i,
      playerId: `p${i}`,
      displayName: `P${i}`,
      avatarId: 'a',
      color: '#fff',
      stack,
      currentBet: 0,
      status: 'active',
      hasActedThisRound: false,
    })),
  } as unknown as GameState;
}

beforeEach(() => {
  useGameStore.setState({ state: null, role: 'idle', assignedPlayerId: null, error: null });
  (recordHand as jest.Mock).mockClear();
});

test('records a won hand when my stack increased', async () => {
  renderHook(() => useStatsRecorder('p0'));

  // Set initial state (hand 1)
  useGameStore.setState({ state: makeState(1, [1000, 1000]) });
  // Hand 2: p0 won 50
  useGameStore.setState({ state: makeState(2, [1050, 950]) });

  await Promise.resolve(); // flush microtasks
  expect(recordHand).toHaveBeenCalledWith({ won: true, potSize: 50 });
});

test('records a lost hand when my stack decreased', async () => {
  renderHook(() => useStatsRecorder('p0'));

  useGameStore.setState({ state: makeState(1, [1000, 1000]) });
  useGameStore.setState({ state: makeState(2, [950, 1050]) });

  await Promise.resolve();
  expect(recordHand).toHaveBeenCalledWith({ won: false, potSize: 50 });
});

test('does not record when hand number is unchanged', async () => {
  renderHook(() => useStatsRecorder('p0'));

  useGameStore.setState({ state: makeState(1, [1000, 1000]) });
  useGameStore.setState({ state: makeState(1, [990, 1010]) });

  await Promise.resolve();
  expect(recordHand).not.toHaveBeenCalled();
});
