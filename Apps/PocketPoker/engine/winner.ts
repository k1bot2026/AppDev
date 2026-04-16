import type { GameState, Intent, ReduceResult } from './types';
import { inHandSeatIndices } from './rotation';

export function applyDeclareWinner(
  state: GameState,
  intent: Extract<Intent, { kind: 'DECLARE_WINNER' }>,
): ReduceResult {
  if (state.phase !== 'showdown') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Winner can only be declared at showdown' } };
  }
  const { winnerSeatIndex } = intent;
  if (!inHandSeatIndices(state).includes(winnerSeatIndex)) {
    return { ok: false, error: { code: 'INVALID_WINNER', message: 'Selected seat is not in this hand' } };
  }
  const seats = state.seats.map((s) => s);
  const winner = seats[winnerSeatIndex]!;
  seats[winnerSeatIndex] = { ...winner, stack: winner.stack + state.pot.main };
  // Reset seat round state.
  for (let i = 0; i < seats.length; i++) {
    const s = seats[i];
    if (!s) continue;
    seats[i] = {
      ...s,
      currentBet: 0,
      hasActedThisRound: false,
      status: (s.status === 'folded' || s.status === 'allIn') ? 'active' : s.status,
    };
  }
  const nextState: GameState = {
    ...state,
    phase: 'lobby',
    pot: { main: 0, sidePots: [] },
    currentBet: 0,
    minRaise: state.config.blinds.bb,
    lastAggressorSeat: null,
    board: {},
    actingSeat: null,
    seats,
    dealerSeat: _advance(state.dealerSeat, seats),
  };
  return {
    ok: true,
    state: nextState,
    events: [
      { kind: 'POT_AWARDED', winnerSeatIndex, amount: state.pot.main },
      { kind: 'HAND_ENDED', handNumber: state.handNumber },
    ],
  };
}

function _advance(from: number, seats: GameState['seats']): number {
  for (let step = 1; step <= seats.length; step++) {
    const candidate = (from + step) % seats.length;
    if (seats[candidate]) return candidate;
  }
  return from;
}
