import type { GameState, Intent, ReduceResult, Seat } from './types';

export function applyJoin(
  state: GameState,
  intent: Extract<Intent, { kind: 'JOIN' }>,
): ReduceResult {
  const { playerId, displayName, avatarId, color } = intent;
  const pendingPlayers = {
    ...state.pendingPlayers,
    [playerId]: { playerId, displayName, avatarId, color },
  };
  return {
    ok: true,
    state: { ...state, pendingPlayers },
    events: [{ kind: 'PLAYER_JOINED', playerId }],
  };
}

export function applySitDown(
  state: GameState,
  intent: Extract<Intent, { kind: 'SIT_DOWN' }>,
): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Can only sit down in lobby' } };
  }
  const { seatIndex, playerId } = intent;
  if (seatIndex < 0 || seatIndex >= state.seats.length) {
    return { ok: false, error: { code: 'INVALID_SEAT', message: 'Seat out of range' } };
  }
  if (state.seats[seatIndex] !== null) {
    return { ok: false, error: { code: 'SEAT_OCCUPIED', message: 'Seat is taken' } };
  }
  const occupied = state.seats.filter((s) => s !== null).length;
  if (occupied >= state.config.maxPlayers) {
    return { ok: false, error: { code: 'TABLE_FULL', message: 'Table is full' } };
  }
  const pending = state.pendingPlayers[playerId];
  const seat: Seat = {
    seatIndex,
    playerId,
    displayName: pending?.displayName ?? 'Player',
    avatarId: pending?.avatarId ?? 'default',
    color: pending?.color ?? '#FFD66B',
    stack: state.config.startingStack,
    currentBet: 0,
    status: 'active',
    hasActedThisRound: false,
  };
  const seats = [...state.seats];
  seats[seatIndex] = seat;
  return { ok: true, state: { ...state, seats }, events: [] };
}

export function applyLeave(
  state: GameState,
  intent: Extract<Intent, { kind: 'LEAVE' }>,
): ReduceResult {
  const idx = state.seats.findIndex((s) => s?.playerId === intent.playerId);
  if (idx < 0) {
    return { ok: true, state, events: [] };
  }
  if (state.phase !== 'lobby') {
    const seats = [...state.seats];
    const seat = seats[idx]!;
    seats[idx] = { ...seat, status: 'sittingOut' };
    return { ok: true, state: { ...state, seats }, events: [{ kind: 'PLAYER_LEFT', playerId: intent.playerId }] };
  }
  const seats = [...state.seats];
  seats[idx] = null;
  return { ok: true, state: { ...state, seats }, events: [{ kind: 'PLAYER_LEFT', playerId: intent.playerId }] };
}
