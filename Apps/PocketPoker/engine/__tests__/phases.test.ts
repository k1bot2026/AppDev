import {
  createInitialState, applyJoin, applySitDown, applyStartHand,
  applyCall, applyCheck, applyFold, applyRaise,
  isBettingRoundComplete, advancePhaseIfReady,
  type GameState,
} from '..';

function unwrap(r: { ok: boolean; state?: GameState }): GameState {
  if (!r.ok || !r.state) throw new Error('Expected ok result');
  return r.state;
}

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function setup(n = 3) {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < n; i++) {
    const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' });
    s = j.ok ? j.state : s;
    const k = applySitDown(s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
    s = k.ok ? k.state : s;
  }
  const started = applyStartHand(s, { kind: 'START_HAND' });
  if (!started.ok) throw new Error();
  return started.state;
}

describe('isBettingRoundComplete', () => {
  it('returns false when a player has not acted', () => {
    const s = setup(3);
    expect(isBettingRoundComplete(s)).toBe(false);
  });

  it('returns true when all active players have matched currentBet and acted', () => {
    let s = setup(3);
    s = unwrap(applyCall(s, { kind: 'CALL', playerId: 'p0' }));
    s = unwrap(applyCall(s, { kind: 'CALL', playerId: 'p1' }));
    s = unwrap(applyCheck(s, { kind: 'CHECK', playerId: 'p2' }));
    expect(isBettingRoundComplete(s)).toBe(true);
  });
});

describe('advancePhaseIfReady', () => {
  it('preflop → flop when betting closes: collects bets to pot, resets currentBet, sets actingSeat to first active after dealer', () => {
    let s = setup(3);
    s = unwrap(applyCall(s, { kind: 'CALL', playerId: 'p0' }));
    s = unwrap(applyCall(s, { kind: 'CALL', playerId: 'p1' }));
    s = unwrap(applyCheck(s, { kind: 'CHECK', playerId: 'p2' }));
    const r = advancePhaseIfReady(s);
    expect(r.state.phase).toBe('flop');
    expect(r.state.pot.main).toBe(30);
    expect(r.state.currentBet).toBe(0);
    expect(r.state.seats.every(seat => seat?.currentBet === 0 || seat === null)).toBe(true);
    expect(r.state.actingSeat).toBe(1);
  });

  it('ends hand if only one player remains (all others folded)', () => {
    let s = setup(3);
    s = unwrap(applyFold(s, { kind: 'FOLD', playerId: 'p0' }));
    s = unwrap(applyFold(s, { kind: 'FOLD', playerId: 'p1' }));
    const r = advancePhaseIfReady(s);
    expect(r.state.phase).toBe('lobby');
    expect(r.state.seats[2]!.stack).toBe(1005);
  });
});
