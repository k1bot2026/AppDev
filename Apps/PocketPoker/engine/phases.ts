import type { GameState, GameEvent, Phase, Seat } from './types';
import { inHandSeatIndices, nextSeatFrom } from './rotation';

export function isBettingRoundComplete(state: GameState): boolean {
  const active = state.seats.filter((s) => s && s.status === 'active') as Seat[];
  const stillToAct = active.filter((s) => !s.hasActedThisRound || s.currentBet < state.currentBet);
  return stillToAct.length === 0;
}

export function inHandCount(state: GameState): number {
  return inHandSeatIndices(state).length;
}

export function advancePhaseIfReady(state: GameState): { state: GameState; events: GameEvent[] } {
  const events: GameEvent[] = [];
  if (
    state.phase === 'lobby' ||
    state.phase === 'ended' ||
    state.phase === 'paused' ||
    state.phase === 'hand_setup'
  ) {
    return { state, events };
  }
  if (inHandCount(state) <= 1) {
    return endHandWithLastStanding(state);
  }
  if (!isBettingRoundComplete(state)) {
    return { state, events };
  }
  const { seats } = _collectBets(state.seats);
  let newState: GameState = {
    ...state,
    seats,
    currentBet: 0,
    minRaise: state.config.blinds.bb,
    lastAggressorSeat: null,
  };

  const from = state.phase;
  const to: Phase = _nextPhase(from);
  newState = { ...newState, phase: to };
  events.push({ kind: 'PHASE_ADVANCED', from, to });

  if (to === 'showdown') {
    newState = { ...newState, actingSeat: null };
    return { state: newState, events };
  }

  const firstPostFlop = nextSeatFrom(newState, newState.dealerSeat);
  newState = { ...newState, actingSeat: firstPostFlop };
  return { state: newState, events };
}

function _collectBets(seats: (Seat | null)[]): { seats: (Seat | null)[] } {
  const out = seats.map((s) => {
    if (!s) return null;
    return { ...s, currentBet: 0, hasActedThisRound: false };
  });
  return { seats: out };
}

function _nextPhase(p: Phase): Phase {
  switch (p) {
    case 'preflop': return 'flop';
    case 'flop':    return 'turn';
    case 'turn':    return 'river';
    case 'river':   return 'showdown';
    default:        return p;
  }
}

export function endHandWithLastStanding(state: GameState): { state: GameState; events: GameEvent[] } {
  const events: GameEvent[] = [];
  const { seats } = _collectBets(state.seats);
  const totalPot = state.pot.main;
  const inHand = seats
    .map((s, i) => (s && s.status !== 'folded' && s.status !== 'sittingOut' && s.status !== 'disconnected') ? i : -1)
    .filter((i) => i >= 0);
  if (inHand.length !== 1) {
    return { state, events };
  }
  const winnerIdx = inHand[0]!;
  const winner = seats[winnerIdx]!;
  seats[winnerIdx] = { ...winner, stack: winner.stack + totalPot };
  events.push({ kind: 'POT_AWARDED', winnerSeatIndex: winnerIdx, amount: totalPot });
  events.push({ kind: 'HAND_ENDED', handNumber: state.handNumber });

  const advanced: GameState = {
    ...state,
    seats,
    pot: { main: 0, sidePots: [] },
    currentBet: 0,
    minRaise: state.config.blinds.bb,
    lastAggressorSeat: null,
    phase: 'lobby',
    board: {},
    actingSeat: null,
    dealerSeat: _nextDealer(state, seats),
  };
  return { state: advanced, events };
}

function _nextDealer(state: GameState, seats: (Seat | null)[]): number {
  const seated = seats
    .map((s, i) => (s ? i : -1))
    .filter((i) => i >= 0)
    .sort((a, b) => a - b);
  if (seated.length === 0) return 0;
  const idx = seated.findIndex((i) => i > state.dealerSeat);
  return idx === -1 ? seated[0]! : seated[idx]!;
}
