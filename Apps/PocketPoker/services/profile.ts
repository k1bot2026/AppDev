import { getDb } from './db';

export type Profile = { displayName: string; avatarId: string; color: string };

export async function loadProfile(): Promise<Profile | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ display_name: string; avatar_id: string; color: string }>(
    'SELECT display_name, avatar_id, color FROM profile WHERE id = 1',
  );
  return row ? { displayName: row.display_name, avatarId: row.avatar_id, color: row.color } : null;
}

export async function saveProfile(p: Profile): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO profile (id, display_name, avatar_id, color) VALUES (1, ?, ?, ?)',
    p.displayName, p.avatarId, p.color,
  );
}
