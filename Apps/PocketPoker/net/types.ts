import type { GameState, Intent, GameEvent } from '@/engine';
import type { Operation } from 'fast-json-patch';

export const PROTOCOL_VERSION = 1;

export type Envelope<P = unknown> = {
  v: number;
  type: string;
  seq: number;
  payload: P;
};

// Client → Host
export type ClientMessage =
  | Envelope<{ playerName: string; avatarId: string; color: string; deviceId: string; pin?: string }> & { type: 'HELLO' }
  | Envelope<Intent> & { type: 'INTENT' }
  | Envelope<Record<string, never>> & { type: 'REQUEST_SNAPSHOT' }
  | Envelope<Record<string, never>> & { type: 'HEARTBEAT' };

// Host → Client
export type HostMessage =
  | Envelope<{ assignedPlayerId: string; assignedSeat: number | null; fullState: GameState }> & { type: 'WELCOME' }
  | Envelope<{ reason: string }> & { type: 'REJECT' }
  | Envelope<{ state: GameState }> & { type: 'STATE_SNAPSHOT' }
  | Envelope<{ ops: Operation[] }> & { type: 'STATE_PATCH' }
  | Envelope<{ code: string; message: string }> & { type: 'ERROR' }
  | Envelope<GameEvent> & { type: 'EVENT' }
  | Envelope<Record<string, never>> & { type: 'HEARTBEAT' };

export function encode<M>(msg: M): string {
  return JSON.stringify(msg);
}

export function decode<M = ClientMessage | HostMessage>(raw: string): M | null {
  try {
    return JSON.parse(raw) as M;
  } catch {
    return null;
  }
}
