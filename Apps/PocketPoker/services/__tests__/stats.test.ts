const store: any = {
  profile: null,
  stats: { hands_played: 0, hands_won: 0, biggest_pot: 0, total_pot_won: 0, games_played: 0 },
};

jest.mock('expo-sqlite', () => ({
  __esModule: true,
  openDatabaseAsync: async () => ({
    execAsync: async () => {},
    getFirstAsync: async (sql: string) =>
      sql.includes('profile') ? store.profile : { id: 1, ...store.stats },
    runAsync: async (sql: string, ...args: any[]) => {
      if (sql.startsWith('INSERT OR REPLACE INTO profile')) {
        store.profile = { display_name: args[0], avatar_id: args[1], color: args[2] };
      } else if (sql.startsWith('UPDATE stats SET\n       hands_played')) {
        const won = args[0] as number;
        const wonAmt = args[1] as number;
        const pot = args[2] as number;
        store.stats.hands_played += 1;
        store.stats.hands_won += won;
        store.stats.total_pot_won += wonAmt;
        if (pot > store.stats.biggest_pot) store.stats.biggest_pot = pot;
      } else if (sql.startsWith('UPDATE stats SET games_played')) {
        store.stats.games_played += 1;
      }
    },
  }),
}));

// Reset db singleton between tests
import { resetDb } from '../db';

beforeEach(() => {
  store.profile = null;
  store.stats = { hands_played: 0, hands_won: 0, biggest_pot: 0, total_pot_won: 0, games_played: 0 };
  resetDb();
});

import { recordHand, loadStats, recordGameStarted } from '../stats';
import { saveProfile, loadProfile } from '../profile';

test('recordHand bumps stats', async () => {
  await recordHand({ won: true, potSize: 200 });
  await recordHand({ won: false, potSize: 50 });
  const s = await loadStats();
  expect(s.handsPlayed).toBe(2);
  expect(s.handsWon).toBe(1);
  expect(s.biggestPot).toBe(200);
  expect(s.totalPotWon).toBe(200);
});

test('recordGameStarted increments games_played', async () => {
  await recordGameStarted();
  await recordGameStarted();
  const s = await loadStats();
  expect(s.gamesPlayed).toBe(2);
});

test('saveProfile + loadProfile round-trips', async () => {
  await saveProfile({ displayName: 'Alice', avatarId: 'av1', color: '#ff0000' });
  const p = await loadProfile();
  expect(p).toEqual({ displayName: 'Alice', avatarId: 'av1', color: '#ff0000' });
});

test('loadProfile returns null when empty', async () => {
  const p = await loadProfile();
  expect(p).toBeNull();
});
