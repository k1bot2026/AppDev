import {
  createInitialState, applyJoin, applySitDown, applyStartHand,
  applyCheck, applyCall, applyFold, applyRaise, applyAllIn,
} from '..';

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

describe('applyFold', () => {
  it('marks player folded and advances acting seat', () => {
    const s = setup(3);
    expect(s.actingSeat).toBe(0);
    const r = applyFold(s, { kind: 'FOLD', playerId: 'p0' });
    if (!r.ok) throw new Error();
    expect(r.state.seats[0]!.status).toBe('folded');
    expect(r.state.actingSeat).toBe(1);
  });

  it('rejects fold by non-acting player', () => {
    const s = setup(3);
    const r = applyFold(s, { kind: 'FOLD', playerId: 'p1' });
    expect(r.ok).toBe(false);
  });
});

describe('applyCall', () => {
  it('matches currentBet, subtracts delta from stack', () => {
    const s = setup(3);
    const r = applyCall(s, { kind: 'CALL', playerId: 'p0' });
    if (!r.ok) throw new Error();
    expect(r.state.seats[0]!.currentBet).toBe(10);
    expect(r.state.seats[0]!.stack).toBe(990);
    expect(r.state.actingSeat).toBe(1);
  });
});

describe('applyCheck', () => {
  it('rejects when currentBet > player.currentBet', () => {
    const s = setup(3);
    const r = applyCheck(s, { kind: 'CHECK', playerId: 'p0' });
    expect(r.ok).toBe(false);
  });

  it('allows BB check when preflop has no raise', () => {
    let s = setup(3);
    const callUTG = applyCall(s, { kind: 'CALL', playerId: 'p0' }); s = callUTG.ok ? callUTG.state : s;
    const callSB = applyCall(s, { kind: 'CALL', playerId: 'p1' }); s = callSB.ok ? callSB.state : s;
    expect(s.actingSeat).toBe(2);
    const chk = applyCheck(s, { kind: 'CHECK', playerId: 'p2' });
    expect(chk.ok).toBe(true);
  });
});

describe('applyRaise', () => {
  it('raises currentBet to the given amount and updates minRaise', () => {
    const s = setup(3);
    const r = applyRaise(s, { kind: 'RAISE', playerId: 'p0', amount: 30 });
    if (!r.ok) throw new Error();
    expect(r.state.currentBet).toBe(30);
    expect(r.state.seats[0]!.currentBet).toBe(30);
    expect(r.state.seats[0]!.stack).toBe(970);
    expect(r.state.minRaise).toBe(20);
    expect(r.state.lastAggressorSeat).toBe(0);
  });

  it('rejects raise below minRaise', () => {
    const s = setup(3);
    const r = applyRaise(s, { kind: 'RAISE', playerId: 'p0', amount: 12 });
    expect(r.ok).toBe(false);
  });

  it('accepts short all-in below minRaise without reopening action', () => {
    let s = setup(3);
    s = { ...s, seats: s.seats.map((seat, i) => i === 0 ? { ...seat!, stack: 5, currentBet: 0 } : seat) };
    const r = applyAllIn(s, { kind: 'ALL_IN', playerId: 'p0' });
    if (!r.ok) throw new Error();
    expect(r.state.seats[0]!.status).toBe('allIn');
    expect(r.state.seats[0]!.currentBet).toBe(5);
    expect(r.state.currentBet).toBe(10);
  });
});

describe('applyAllIn', () => {
  it('pushes full stack forward and marks seat allIn', () => {
    const s = setup(3);
    const r = applyAllIn(s, { kind: 'ALL_IN', playerId: 'p0' });
    if (!r.ok) throw new Error();
    expect(r.state.seats[0]!.status).toBe('allIn');
    expect(r.state.seats[0]!.stack).toBe(0);
    expect(r.state.seats[0]!.currentBet).toBe(1000);
  });
});
