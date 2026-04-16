import type { GameState, Intent, ReduceResult } from './types';
import { applyJoin, applySitDown, applyLeave } from './seats';
import { applyStartHand } from './handSetup';
import { applyCheck, applyCall, applyFold, applyRaise, applyAllIn } from './betting';
import { applyDeclareWinner } from './winner';
import { applyPause, applyResume, applyUndoLastHand } from './control';
import { advancePhaseIfReady } from './phases';

export function reduce(state: GameState, intent: Intent): ReduceResult {
  const result = _dispatch(state, intent);
  if (!result.ok) return result;
  const advanced = advancePhaseIfReady(result.state);
  return { ok: true, state: advanced.state, events: [...result.events, ...advanced.events] };
}

function _dispatch(state: GameState, intent: Intent): ReduceResult {
  switch (intent.kind) {
    case 'JOIN':           return applyJoin(state, intent);
    case 'SIT_DOWN':       return applySitDown(state, intent);
    case 'LEAVE':          return applyLeave(state, intent);
    case 'READY':          return { ok: true, state, events: [] };
    case 'START_HAND':     return applyStartHand(state, intent);
    case 'CHECK':          return applyCheck(state, intent);
    case 'CALL':           return applyCall(state, intent);
    case 'FOLD':           return applyFold(state, intent);
    case 'RAISE':          return applyRaise(state, intent);
    case 'ALL_IN':         return applyAllIn(state, intent);
    case 'DECLARE_WINNER': return applyDeclareWinner(state, intent);
    case 'ADVANCE_PHASE':  return { ok: false, error: { code: 'UNUSED', message: 'ADVANCE_PHASE not used in M1' } };
    case 'UNDO_LAST_HAND': return applyUndoLastHand(state, intent);
    case 'PAUSE':          return applyPause(state, intent);
    case 'RESUME':         return applyResume(state, intent);
    case 'KICK':           return { ok: false, error: { code: 'NOT_IMPLEMENTED', message: 'KICK in M2' } };
    case 'ADJUST_STACK':   return _applyAdjustStack(state, intent);
    case 'UPDATE_BLINDS':  return _applyUpdateBlinds(state, intent);
    default: {
      const _exhaustive: never = intent;
      return { ok: false, error: { code: 'UNKNOWN_INTENT', message: `Unknown intent: ${(_exhaustive as Intent).kind}` } };
    }
  }
}

function _applyAdjustStack(state: GameState, intent: Extract<Intent, { kind: 'ADJUST_STACK' }>): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Adjust only in lobby' } };
  }
  const seat = state.seats[intent.targetSeatIndex];
  if (!seat) return { ok: false, error: { code: 'EMPTY_SEAT', message: 'Seat is empty' } };
  const newStack = seat.stack + intent.delta;
  if (newStack < 0) return { ok: false, error: { code: 'NEGATIVE_STACK', message: 'Stack cannot go below 0' } };
  const seats = [...state.seats];
  seats[intent.targetSeatIndex] = { ...seat, stack: newStack };
  return { ok: true, state: { ...state, seats }, events: [] };
}

function _applyUpdateBlinds(state: GameState, intent: Extract<Intent, { kind: 'UPDATE_BLINDS' }>): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Change blinds only in lobby' } };
  }
  if (intent.sb <= 0 || intent.bb <= intent.sb) {
    return { ok: false, error: { code: 'INVALID_BLINDS', message: 'bb must exceed sb; both positive' } };
  }
  return {
    ok: true,
    state: { ...state, config: { ...state.config, blinds: { sb: intent.sb, bb: intent.bb }, ante: intent.ante } },
    events: [],
  };
}
