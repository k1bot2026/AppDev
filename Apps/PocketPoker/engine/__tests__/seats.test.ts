import { createInitialState } from '../init';
import { applyJoin, applySitDown, applyLeave } from '../seats';

const baseConfig = {
  blinds: { sb: 5, bb: 10 },
  ante: 0,
  startingStack: 1000,
  maxPlayers: 8,
  mode: 'physical' as const,
};

describe('applyJoin', () => {
  it('returns ok with a player registered (no seat yet)', () => {
    const state = createInitialState({ gameId: 'g', config: baseConfig });
    const result = applyJoin(state, {
      kind: 'JOIN',
      playerId: 'p1',
      displayName: 'Alice',
      avatarId: 'a1',
      color: '#fff',
    });
    expect(result.ok).toBe(true);
  });
});

describe('applySitDown', () => {
  it('puts a player in an empty seat with starting stack', () => {
    const state = createInitialState({ gameId: 'g', config: baseConfig });
    const joined = applyJoin(state, {
      kind: 'JOIN', playerId: 'p1', displayName: 'A', avatarId: 'a', color: '#f00',
    });
    if (!joined.ok) throw new Error('join failed');
    const sat = applySitDown(joined.state, { kind: 'SIT_DOWN', playerId: 'p1', seatIndex: 3 });
    if (!sat.ok) throw new Error('sit failed');
    expect(sat.state.seats[3]).toMatchObject({
      seatIndex: 3,
      playerId: 'p1',
      displayName: 'A',
      stack: 1000,
      status: 'active',
      currentBet: 0,
    });
  });

  it('rejects seating a second player in an occupied seat', () => {
    const state = createInitialState({ gameId: 'g', config: baseConfig });
    const s1 = applyJoin(state, { kind: 'JOIN', playerId: 'p1', displayName: 'A', avatarId: 'a', color: '#f00' });
    const s2 = applySitDown(s1.ok ? s1.state : state, { kind: 'SIT_DOWN', playerId: 'p1', seatIndex: 3 });
    const s3 = applyJoin(s2.ok ? s2.state : state, { kind: 'JOIN', playerId: 'p2', displayName: 'B', avatarId: 'a', color: '#0f0' });
    const res = applySitDown(s3.ok ? s3.state : state, { kind: 'SIT_DOWN', playerId: 'p2', seatIndex: 3 });
    expect(res.ok).toBe(false);
  });

  it('rejects seating when lobby has hit maxPlayers', () => {
    const small = createInitialState({ gameId: 'g', config: { ...baseConfig, maxPlayers: 2 } });
    let s = small;
    for (let i = 0; i < 2; i++) {
      const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: String(i), avatarId: 'a', color: '#fff' });
      if (!j.ok) throw new Error();
      const k = applySitDown(j.state, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
      if (!k.ok) throw new Error();
      s = k.state;
    }
    const j = applyJoin(s, { kind: 'JOIN', playerId: 'p3', displayName: 'C', avatarId: 'a', color: '#fff' });
    expect(j.ok).toBe(true);
    const k = applySitDown(j.ok ? j.state : s, { kind: 'SIT_DOWN', playerId: 'p3', seatIndex: 2 });
    expect(k.ok).toBe(false);
  });
});

describe('applyLeave', () => {
  it('removes a player from a seat in lobby phase', () => {
    const state = createInitialState({ gameId: 'g', config: baseConfig });
    const j = applyJoin(state, { kind: 'JOIN', playerId: 'p1', displayName: 'A', avatarId: 'a', color: '#fff' });
    const s = applySitDown(j.ok ? j.state : state, { kind: 'SIT_DOWN', playerId: 'p1', seatIndex: 3 });
    const leave = applyLeave(s.ok ? s.state : state, { kind: 'LEAVE', playerId: 'p1' });
    expect(leave.ok).toBe(true);
    if (leave.ok) expect(leave.state.seats[3]).toBeNull();
  });
});
