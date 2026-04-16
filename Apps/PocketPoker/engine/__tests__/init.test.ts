import { createInitialState } from '../init';

describe('createInitialState', () => {
  it('creates a lobby-phase game with empty seats', () => {
    const state = createInitialState({
      gameId: 'game-1',
      config: {
        blinds: { sb: 5, bb: 10 },
        ante: 0,
        startingStack: 1000,
        maxPlayers: 8,
        mode: 'physical',
      },
    });

    expect(state.phase).toBe('lobby');
    expect(state.seats.length).toBe(8);
    expect(state.seats.every((s) => s === null)).toBe(true);
    expect(state.pot).toEqual({ main: 0, sidePots: [] });
    expect(state.handNumber).toBe(0);
    expect(state.dealerSeat).toBe(0);
    expect(state.actionHistory).toEqual([]);
  });
});
