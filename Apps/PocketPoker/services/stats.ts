import { getDb } from './db';

export type Stats = {
  handsPlayed: number;
  handsWon: number;
  biggestPot: number;
  totalPotWon: number;
  gamesPlayed: number;
};

export async function loadStats(): Promise<Stats> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM stats WHERE id = 1');
  return {
    handsPlayed: row?.hands_played ?? 0,
    handsWon: row?.hands_won ?? 0,
    biggestPot: row?.biggest_pot ?? 0,
    totalPotWon: row?.total_pot_won ?? 0,
    gamesPlayed: row?.games_played ?? 0,
  };
}

export async function recordHand(args: { won: boolean; potSize: number }): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE stats SET
       hands_played = hands_played + 1,
       hands_won = hands_won + ?,
       total_pot_won = total_pot_won + ?,
       biggest_pot = CASE WHEN ? > biggest_pot THEN ? ELSE biggest_pot END
     WHERE id = 1`,
    args.won ? 1 : 0, args.won ? args.potSize : 0, args.potSize, args.potSize,
  );
}

export async function recordGameStarted(): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE stats SET games_played = games_played + 1 WHERE id = 1');
}
