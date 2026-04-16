import type { GameState, Intent, ReduceResult } from './types';

export function applyPause(
  state: GameState,
  intent: Extract<Intent, { kind: 'PAUSE' }>,
): ReduceResult {
  if (state.phase === 'paused') {
    return { ok: false, error: { code: 'ALREADY_PAUSED', message: 'Game is already paused' } };
  }
  if (state.phase === 'lobby' || state.phase === 'ended') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Cannot pause in lobby or ended state' } };
  }
  return {
    ok: true,
    state: {
      ...state,
      phase: 'paused',
      prePausedPhase: state.phase,
      pausedReason: {
        type: intent.reason,
        playerIds: intent.affectedPlayerIds ?? [intent.playerId],
      },
    },
    events: [{ kind: 'PAUSED', reason: intent.reason }],
  };
}

export function applyResume(
  state: GameState,
  _intent: Extract<Intent, { kind: 'RESUME' }>,
): ReduceResult {
  if (state.phase !== 'paused') {
    return { ok: false, error: { code: 'NOT_PAUSED', message: 'Game is not paused' } };
  }
  if (!state.prePausedPhase) {
    return { ok: false, error: { code: 'NO_PRIOR_PHASE', message: 'No prior phase to resume to' } };
  }
  return {
    ok: true,
    state: {
      ...state,
      phase: state.prePausedPhase,
      prePausedPhase: undefined,
      pausedReason: undefined,
    },
    events: [{ kind: 'RESUMED' }],
  };
}

export function applyUndoLastHand(
  state: GameState,
  _intent: Extract<Intent, { kind: 'UNDO_LAST_HAND' }>,
): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Can only undo from lobby (between hands)' } };
  }
  if (!state.previousState) {
    return { ok: false, error: { code: 'NO_PREVIOUS_STATE', message: 'No previous state to restore' } };
  }
  return {
    ok: true,
    state: state.previousState,
    events: [],
  };
}
