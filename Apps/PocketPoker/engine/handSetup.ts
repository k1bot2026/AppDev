import type { GameState, Intent, ReduceResult, GameEvent } from './types';
import { activeSeatIndices } from './rotation';

export function applyStartHand(
  state: GameState,
  _intent: Extract<Intent, { kind: 'START_HAND' }>,
): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Can only start from lobby' } };
  }
  const seated = state.seats.map((s, i) => (s ? i : -1)).filter((i) => i >= 0);
  if (seated.length < 2) {
    return { ok: false, error: { code: 'NOT_ENOUGH_PLAYERS', message: 'Need ≥2 players to start' } };
  }

  const handNumber = state.handNumber + 1;
  const { dealerSeat, smallBlindSeat, bigBlindSeat, firstToAct } = _computePositions(state, seated);

  let seats = state.seats.map((s) => {
    if (!s) return null;
    return {
      ...s,
      currentBet: 0,
      hasActedThisRound: false,
      status: s.status === 'disconnected' ? 'sittingOut' as const : (s.status === 'sittingOut' ? 'sittingOut' as const : 'active' as const),
    };
  });

  const events: GameEvent[] = [{ kind: 'HAND_STARTED', handNumber }];
  let potMain = state.pot.main;

  // Post antes.
  if (state.config.ante > 0) {
    for (const idx of seated) {
      const seat = seats[idx]!;
      if (seat.status !== 'active') continue;
      const ante = Math.min(seat.stack, state.config.ante);
      seats[idx] = { ...seat, stack: seat.stack - ante };
      potMain += ante;
      events.push({ kind: 'BET_POSTED', seatIndex: idx, amount: ante, reason: 'ante' });
    }
  }

  // Post small blind.
  const sbSeat = seats[smallBlindSeat]!;
  const sbAmount = Math.min(sbSeat.stack, state.config.blinds.sb);
  seats[smallBlindSeat] = { ...sbSeat, stack: sbSeat.stack - sbAmount, currentBet: sbAmount };
  events.push({ kind: 'BET_POSTED', seatIndex: smallBlindSeat, amount: sbAmount, reason: 'blind_small' });

  // Post big blind.
  const bbSeat = seats[bigBlindSeat]!;
  const bbAmount = Math.min(bbSeat.stack, state.config.blinds.bb);
  seats[bigBlindSeat] = { ...bbSeat, stack: bbSeat.stack - bbAmount, currentBet: bbAmount };
  events.push({ kind: 'BET_POSTED', seatIndex: bigBlindSeat, amount: bbAmount, reason: 'blind_big' });

  potMain += sbAmount + bbAmount;

  const previousState = { ...state, seats: state.seats, board: { ...state.board } };

  return {
    ok: true,
    state: {
      ...state,
      phase: 'preflop',
      handNumber,
      dealerSeat,
      smallBlindSeat,
      bigBlindSeat,
      actingSeat: firstToAct,
      seats,
      pot: { main: potMain, sidePots: [] },
      currentBet: bbAmount,
      minRaise: state.config.blinds.bb,
      lastAggressorSeat: null,
      board: {},
      previousState,
    },
    events,
  };
}

function _computePositions(
  state: GameState,
  seated: number[],
): { dealerSeat: number; smallBlindSeat: number; bigBlindSeat: number; firstToAct: number } {
  const n = seated.length;
  const sortedFromDealer = _rotateSeatedFromDealer(seated, state.dealerSeat);
  const dealerSeat = sortedFromDealer[0]!;

  if (n === 2) {
    return {
      dealerSeat,
      smallBlindSeat: dealerSeat,
      bigBlindSeat: sortedFromDealer[1]!,
      firstToAct: dealerSeat,
    };
  }

  const smallBlindSeat = sortedFromDealer[1]!;
  const bigBlindSeat = sortedFromDealer[2]!;
  const firstToAct = sortedFromDealer[3 % n]!;
  return { dealerSeat, smallBlindSeat, bigBlindSeat, firstToAct };
}

function _rotateSeatedFromDealer(seated: number[], dealerSeatInput: number): number[] {
  const sorted = [...seated].sort((a, b) => a - b);
  let startIdx = sorted.findIndex((i) => i >= dealerSeatInput);
  if (startIdx < 0) startIdx = 0;
  return [...sorted.slice(startIdx), ...sorted.slice(0, startIdx)];
}
