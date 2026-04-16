import {
  createInitialState, applyJoin, applySitDown, applyStartHand,
  applyCall, applyCheck, advancePhaseIfReady, applyDeclareWinner,
  type GameState,
} from '..';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function unwrap(r: { ok: boolean; state?: GameState }): GameState {
  if (!r.ok || !r.state) throw new Error('Expected ok result');
  return r.state;
}

function everyoneChecksToShowdown() {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < 3; i++) {
    s = unwrap(applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' }));
    s = unwrap(applySitDown(s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i }));
  }
  s = unwrap(applyStartHand(s, { kind: 'START_HAND' }));
  s = unwrap(applyCall(s, { kind: 'CALL', playerId: 'p0' }));
  s = unwrap(applyCall(s, { kind: 'CALL', playerId: 'p1' }));
  s = unwrap(applyCheck(s, { kind: 'CHECK', playerId: 'p2' }));
  s = advancePhaseIfReady(s).state;
  for (const _phase of ['flop', 'turn', 'river'] as const) {
    s = unwrap(applyCheck(s, { kind: 'CHECK', playerId: 'p1' }));
    s = unwrap(applyCheck(s, { kind: 'CHECK', playerId: 'p2' }));
    s = unwrap(applyCheck(s, { kind: 'CHECK', playerId: 'p0' }));
    s = advancePhaseIfReady(s).state;
  }
  return s;
}

describe('applyDeclareWinner', () => {
  it('awards pot to declared winner, resets hand, moves dealer button', () => {
    const s = everyoneChecksToShowdown();
    expect(s.phase).toBe('showdown');
    expect(s.pot.main).toBe(30);
    const r = applyDeclareWinner(s, { kind: 'DECLARE_WINNER', playerId: 'p0', winnerSeatIndex: 1 });
    if (!r.ok) throw new Error();
    expect(r.state.phase).toBe('lobby');
    expect(r.state.pot.main).toBe(0);
    expect(r.state.seats[1]!.stack).toBe(1020);
    expect(r.state.dealerSeat).toBe(1);
    expect(r.state.handNumber).toBe(1);
    expect(r.state.board).toEqual({});
  });

  it('rejects if phase is not showdown', () => {
    const s = createInitialState({ gameId: 'g', config: cfg });
    const r = applyDeclareWinner(s, { kind: 'DECLARE_WINNER', playerId: 'p0', winnerSeatIndex: 0 });
    expect(r.ok).toBe(false);
  });

  it('rejects if winnerSeatIndex is not in hand', () => {
    const s = everyoneChecksToShowdown();
    const r = applyDeclareWinner(s, { kind: 'DECLARE_WINNER', playerId: 'p0', winnerSeatIndex: 5 });
    expect(r.ok).toBe(false);
  });
});
