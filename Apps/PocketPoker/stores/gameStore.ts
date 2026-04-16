import { create } from 'zustand';
import type { GameState, Intent } from '@/engine';
import type { HostSession } from '@/net/host/session';
import type { ClientSession } from '@/net/client/session';

type Role = 'host' | 'client' | 'idle';

type GameStoreState = {
  role: Role;
  state: GameState | null;
  assignedPlayerId: string | null;
  error: { code: string; message: string } | null;

  attachHost: (session: HostSession) => void;
  attachClient: (session: ClientSession, playerId: string) => void;
  detach: () => void;

  sendIntent: (intent: Intent) => void;
  setState: (s: GameState) => void;
  setError: (e: { code: string; message: string } | null) => void;
};

let currentHost: HostSession | null = null;
let currentClient: ClientSession | null = null;

export const useGameStore = create<GameStoreState>((set, get) => ({
  role: 'idle',
  state: null,
  assignedPlayerId: null,
  error: null,

  attachHost: (session) => {
    currentHost = session;
    set({ role: 'host', state: session.getState() });
    session.onStateChange((s) => set({ state: s }));
  },
  attachClient: (session, playerId) => {
    currentClient = session;
    set({ role: 'client', assignedPlayerId: playerId });
  },
  detach: () => {
    currentHost?.stop();
    currentClient?.close();
    currentHost = null;
    currentClient = null;
    set({ role: 'idle', state: null, assignedPlayerId: null, error: null });
  },
  sendIntent: (intent) => {
    if (get().role === 'host' && currentHost) currentHost.applyLocalIntent(intent);
    else if (get().role === 'client' && currentClient) currentClient.sendIntent(intent);
  },
  setState: (s) => set({ state: s }),
  setError: (e) => set({ error: e }),
}));
