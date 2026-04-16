import type { GameState, Intent, ReduceResult, Seat, GameEvent } from './types';
import { nextSeatFrom } from './rotation';

function _requireActing(
  state: GameState,
  playerId: string,
): { ok: true; seat: Seat } | { ok: false; error: { code: string; message: string } } {
  if (state.actingSeat === null) {
    return { ok: false, error: { code: 'NO_ACTING_SEAT', message: 'No player is acting' } };
  }
  const seat = state.seats[state.actingSeat];
  if (!seat) {
    return { ok: false, error: { code: 'INVALID_STATE', message: 'Acting seat is empty' } };
  }
  if (seat.playerId !== playerId) {
    return { ok: false, error: { code: 'NOT_YOUR_TURN', message: 'It is not your turn' } };
  }
  return { ok: true, seat };
}

function _afterAction(state: GameState, updatedSeats: (Seat | null)[], actorIdx: number): GameState {
  const seat = updatedSeats[actorIdx];
  if (seat && seat.status === 'active') {
    updatedSeats[actorIdx] = { ...seat, hasActedThisRound: true };
  }
  const next = nextSeatFrom({ ...state, seats: updatedSeats }, actorIdx);
  return { ...state, seats: updatedSeats, actingSeat: next };
}

export function applyFold(state: GameState, intent: Extract<Intent, { kind: 'FOLD' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  seats[idx] = { ...r.seat, status: 'folded' };
  const newState = _afterAction(state, seats, idx);
  return {
    ok: true,
    state: newState,
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, action: 'FOLD' }],
  };
}

export function applyCheck(state: GameState, intent: Extract<Intent, { kind: 'CHECK' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const seat = r.seat;
  if (state.currentBet > seat.currentBet) {
    return { ok: false, error: { code: 'CANNOT_CHECK', message: `Facing a bet of ${state.currentBet}` } };
  }
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  const newState = _afterAction(state, seats, idx);
  return {
    ok: true,
    state: newState,
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, action: 'CHECK' }],
  };
}

export function applyCall(state: GameState, intent: Extract<Intent, { kind: 'CALL' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const seat = r.seat;
  const toCall = state.currentBet - seat.currentBet;
  if (toCall <= 0) {
    return { ok: false, error: { code: 'NOTHING_TO_CALL', message: 'No outstanding bet' } };
  }
  const actualDelta = Math.min(toCall, seat.stack);
  const newSeat: Seat = {
    ...seat,
    stack: seat.stack - actualDelta,
    currentBet: seat.currentBet + actualDelta,
    status: seat.stack - actualDelta === 0 ? 'allIn' : seat.status,
  };
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  seats[idx] = newSeat;
  const stateWithPot = { ...state, pot: { ...state.pot, main: state.pot.main + actualDelta } };
  const newState = _afterAction(stateWithPot, seats, idx);
  return {
    ok: true,
    state: newState,
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, action: 'CALL', amount: actualDelta }],
  };
}

export function applyRaise(state: GameState, intent: Extract<Intent, { kind: 'RAISE' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const seat = r.seat;
  const raiseTo = intent.amount;
  const delta = raiseTo - seat.currentBet;
  if (delta <= 0) {
    return { ok: false, error: { code: 'INVALID_RAISE', message: 'Amount must exceed current bet' } };
  }
  if (delta > seat.stack) {
    return { ok: false, error: { code: 'INSUFFICIENT_STACK', message: 'Not enough chips' } };
  }
  const raiseSize = raiseTo - state.currentBet;
  if (raiseSize < state.minRaise && seat.stack > delta) {
    return { ok: false, error: { code: 'BELOW_MIN_RAISE', message: `Min raise is ${state.minRaise}` } };
  }
  const allIn = seat.stack - delta === 0;
  const newSeat: Seat = {
    ...seat,
    stack: seat.stack - delta,
    currentBet: raiseTo,
    status: allIn ? 'allIn' : seat.status,
  };
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  seats[idx] = newSeat;

  // Reopen action for all still-active players.
  for (let i = 0; i < seats.length; i++) {
    if (i === idx) continue;
    const s = seats[i];
    if (s && s.status === 'active') {
      seats[i] = { ...s, hasActedThisRound: false };
    }
  }

  const next = nextSeatFrom({ ...state, seats }, idx);
  return {
    ok: true,
    state: {
      ...state,
      seats,
      pot: { ...state.pot, main: state.pot.main + delta },
      currentBet: raiseTo,
      minRaise: Math.max(state.minRaise, raiseSize),
      lastAggressorSeat: idx,
      actingSeat: next,
    },
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, action: 'RAISE', amount: raiseTo }],
  };
}

export function applyAllIn(state: GameState, intent: Extract<Intent, { kind: 'ALL_IN' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const seat = r.seat;
  if (seat.stack <= 0) {
    return { ok: false, error: { code: 'NO_STACK', message: 'No chips to bet' } };
  }

  const newTotal = seat.currentBet + seat.stack;
  const raiseSize = newTotal - state.currentBet;
  const isFullRaise = raiseSize >= state.minRaise;

  const newSeat: Seat = {
    ...seat,
    stack: 0,
    currentBet: newTotal,
    status: 'allIn',
  };
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  seats[idx] = newSeat;

  let newCurrentBet = state.currentBet;
  let newMinRaise = state.minRaise;
  let newLastAggressor = state.lastAggressorSeat;
  const additionalChips = seat.stack; // chips added from stack to pot

  if (newTotal > state.currentBet) {
    newCurrentBet = newTotal;
    if (isFullRaise) {
      newMinRaise = Math.max(state.minRaise, raiseSize);
      newLastAggressor = idx;
      // Reopen action.
      for (let i = 0; i < seats.length; i++) {
        if (i === idx) continue;
        const s = seats[i];
        if (s && s.status === 'active') seats[i] = { ...s, hasActedThisRound: false };
      }
    }
  }

  const next = nextSeatFrom({ ...state, seats }, idx);
  return {
    ok: true,
    state: {
      ...state,
      seats,
      pot: { ...state.pot, main: state.pot.main + additionalChips },
      currentBet: newCurrentBet,
      minRaise: newMinRaise,
      lastAggressorSeat: newLastAggressor,
      actingSeat: next,
    },
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, action: 'ALL_IN', amount: newTotal }],
  };
}
