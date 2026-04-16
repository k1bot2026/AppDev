import type { GameConfig, GameState } from './types';

export type CreateInitialStateInput = {
  gameId: string;
  config: GameConfig;
};

export function createInitialState({ gameId, config }: CreateInitialStateInput): GameState {
  return {
    gameId,
    phase: 'lobby',
    config,
    seats: Array.from({ length: 8 }, () => null),
    pendingPlayers: {},
    dealerSeat: 0,
    smallBlindSeat: 0,
    bigBlindSeat: 0,
    actingSeat: null,
    pot: { main: 0, sidePots: [] },
    currentBet: 0,
    minRaise: config.blinds.bb,
    lastAggressorSeat: null,
    board: {},
    handNumber: 0,
    actionHistory: [],
  };
}
