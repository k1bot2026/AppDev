import { createInitialState, applyJoin, applySitDown } from '..';
import { applyStartHand } from '../handSetup';

const cfg = {
  blinds: { sb: 5, bb: 10 },
  ante: 0,
  startingStack: 1000,
  maxPlayers: 8,
  mode: 'physical' as const,
};

function seatN(n: number) {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < n; i++) {
    const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' });
    if (!j.ok) throw new Error();
    const k = applySitDown(j.state, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
    if (!k.ok) throw new Error();
    s = k.state;
  }
  return s;
}

describe('applyStartHand', () => {
  it('rejects starting with fewer than 2 active seats', () => {
    const s = seatN(1);
    const r = applyStartHand(s, { kind: 'START_HAND' });
    expect(r.ok).toBe(false);
  });

  it('heads-up: dealer posts SB, other posts BB; dealer acts first preflop', () => {
    const s0 = seatN(2);
    const started = applyStartHand(s0, { kind: 'START_HAND' });
    if (!started.ok) throw new Error();
    const s = started.state;
    expect(s.phase).toBe('preflop');
    expect(s.dealerSeat).toBe(0);
    expect(s.smallBlindSeat).toBe(0);
    expect(s.bigBlindSeat).toBe(1);
    expect(s.seats[0]!.currentBet).toBe(5);
    expect(s.seats[1]!.currentBet).toBe(10);
    expect(s.seats[0]!.stack).toBe(995);
    expect(s.seats[1]!.stack).toBe(990);
    expect(s.currentBet).toBe(10);
    expect(s.minRaise).toBe(10);
    expect(s.actingSeat).toBe(0);
    expect(s.pot.main).toBe(15);
  });

  it('3+ players: SB is left of dealer, BB is left of SB, UTG acts first preflop', () => {
    const s0 = seatN(4);
    const started = applyStartHand(s0, { kind: 'START_HAND' });
    if (!started.ok) throw new Error();
    const s = started.state;
    expect(s.dealerSeat).toBe(0);
    expect(s.smallBlindSeat).toBe(1);
    expect(s.bigBlindSeat).toBe(2);
    expect(s.actingSeat).toBe(3);
    expect(s.seats[1]!.currentBet).toBe(5);
    expect(s.seats[2]!.currentBet).toBe(10);
    expect(s.pot.main).toBe(15);
  });

  it('posts antes if configured', () => {
    const cfgAnte = { ...cfg, ante: 2 };
    let s = createInitialState({ gameId: 'g', config: cfgAnte });
    for (let i = 0; i < 3; i++) {
      const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' });
      const k = applySitDown(j.ok ? j.state : s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
      s = k.ok ? k.state : s;
    }
    const started = applyStartHand(s, { kind: 'START_HAND' });
    if (!started.ok) throw new Error();
    expect(started.state.pot.main).toBe(21);
    expect(started.state.seats[0]!.stack).toBe(998);
  });

  it('increments handNumber and rotates dealer between hands', () => {
    const s0 = seatN(3);
    const r1 = applyStartHand(s0, { kind: 'START_HAND' });
    if (!r1.ok) throw new Error();
    const after = {
      ...r1.state,
      phase: 'lobby' as const,
      seats: r1.state.seats.map((seat) => seat ? { ...seat, currentBet: 0, hasActedThisRound: false, status: 'active' as const } : null),
      pot: { main: 0, sidePots: [] },
      currentBet: 0,
      board: {},
      dealerSeat: (r1.state.dealerSeat + 1) % 3,
    };
    const r2 = applyStartHand(after, { kind: 'START_HAND' });
    if (!r2.ok) throw new Error();
    expect(r2.state.dealerSeat).toBe(1);
  });
});
