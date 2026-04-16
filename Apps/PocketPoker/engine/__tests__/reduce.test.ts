import { createInitialState, reduce, type GameState } from '..';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function unwrap(r: { ok: boolean; state?: GameState }): GameState {
  if (!r.ok || !r.state) throw new Error('Expected ok result');
  return r.state;
}

describe('reduce', () => {
  it('dispatches JOIN to applyJoin', () => {
    const s = createInitialState({ gameId: 'g', config: cfg });
    const r = reduce(s, { kind: 'JOIN', playerId: 'p1', displayName: 'A', avatarId: 'a', color: '#fff' });
    expect(r.ok).toBe(true);
  });

  it('returns error for unknown intent kind', () => {
    const s = createInitialState({ gameId: 'g', config: cfg });
    // @ts-expect-error intentionally invalid
    const r = reduce(s, { kind: 'NOPE' });
    expect(r.ok).toBe(false);
  });

  it('runs advancePhaseIfReady after mutating actions', () => {
    let s = createInitialState({ gameId: 'g', config: cfg });
    s = unwrap(reduce(s, { kind: 'JOIN', playerId: 'p0', displayName: 'A', avatarId: 'a', color: '#fff' }));
    s = unwrap(reduce(s, { kind: 'SIT_DOWN', playerId: 'p0', seatIndex: 0 }));
    s = unwrap(reduce(s, { kind: 'JOIN', playerId: 'p1', displayName: 'B', avatarId: 'a', color: '#fff' }));
    s = unwrap(reduce(s, { kind: 'SIT_DOWN', playerId: 'p1', seatIndex: 1 }));
    s = unwrap(reduce(s, { kind: 'START_HAND' }));
    expect(s.phase).toBe('preflop');
    // Heads-up: p0 is SB+dealer, p1 is BB. p0 acts first.
    s = unwrap(reduce(s, { kind: 'CALL', playerId: 'p0' }));
    s = unwrap(reduce(s, { kind: 'CHECK', playerId: 'p1' }));
    expect(s.phase).toBe('flop'); // auto-advanced
  });
});
