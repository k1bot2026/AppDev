import { compare } from 'fast-json-patch';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { reduce, type GameState, type Intent } from '@/engine';
import { PROTOCOL_VERSION, type ClientMessage, type HostMessage } from '../types';
import { startHostServer, type ClientHandle, type HostServer } from './wsServer';
import { advertise, type MdnsAdvertiser } from './mdns';
import { nanoid } from 'nanoid';

const KEEP_AWAKE_TAG = 'pocketpoker';

export type StartSessionOptions = {
  gameName: string;
  hostPlayer: { playerId: string; displayName: string; avatarId: string; color: string };
  initialState: GameState;
  port?: number;
  pin?: string;
};

export type HostSession = {
  stop: () => void;
  applyLocalIntent: (intent: Intent) => void;
  getState: () => GameState;
  onStateChange: (listener: (s: GameState) => void) => () => void;
};

export function startHostSession(opts: StartSessionOptions): HostSession {
  let state = opts.initialState;
  let seqOut = 0;
  const pidByClient = new Map<string, string>();
  const listeners: Array<(s: GameState) => void> = [];

  activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});

  const server: HostServer = startHostServer({
    port: opts.port ?? 8080,
    onConnect: () => {
      // Wait for HELLO before acknowledging.
    },
    onMessage: (client: ClientHandle, msg: ClientMessage) => {
      if (msg.type === 'HELLO') {
        if (opts.pin && msg.payload.pin !== opts.pin) {
          client.send({ v: PROTOCOL_VERSION, type: 'REJECT', seq: ++seqOut, payload: { reason: 'Invalid PIN' } });
          client.close();
          return;
        }
        const playerId = nanoid(10);
        pidByClient.set(client.id, playerId);
        const r = reduce(state, {
          kind: 'JOIN',
          playerId,
          displayName: msg.payload.playerName,
          avatarId: msg.payload.avatarId,
          color: msg.payload.color,
        });
        if (!r.ok) {
          client.send({ v: PROTOCOL_VERSION, type: 'REJECT', seq: ++seqOut, payload: { reason: r.error.message } });
          client.close();
          return;
        }
        state = r.state;
        notify();
        client.send({
          v: PROTOCOL_VERSION,
          type: 'WELCOME',
          seq: ++seqOut,
          payload: { assignedPlayerId: playerId, assignedSeat: null, fullState: state },
        });
      } else if (msg.type === 'INTENT') {
        handleIntent(client, msg.payload);
      } else if (msg.type === 'REQUEST_SNAPSHOT') {
        client.send({ v: PROTOCOL_VERSION, type: 'STATE_SNAPSHOT', seq: ++seqOut, payload: { state } });
      }
    },
    onDisconnect: (client: ClientHandle) => {
      const playerId = pidByClient.get(client.id);
      if (playerId) {
        const prev = state;
        const r = reduce(state, {
          kind: 'PAUSE',
          playerId: opts.hostPlayer.playerId,
          reason: 'disconnect',
          affectedPlayerIds: [playerId],
        });
        if (r.ok) {
          state = r.state;
          broadcastPatch(prev, state);
          notify();
        }
        pidByClient.delete(client.id);
      }
    },
  });

  const adv: MdnsAdvertiser = advertise({
    gameName: opts.gameName,
    hostPlayer: opts.hostPlayer.displayName,
    port: opts.port ?? 8080,
    playerCount: countSeated(state),
    maxPlayers: state.config.maxPlayers,
    version: '0.1.0',
    requiresPin: !!opts.pin,
  });

  function handleIntent(client: ClientHandle, intent: Intent) {
    const prev = state;
    const result = reduce(state, intent);
    if (!result.ok) {
      client.send({
        v: PROTOCOL_VERSION,
        type: 'ERROR',
        seq: ++seqOut,
        payload: { code: result.error.code, message: result.error.message },
      });
      return;
    }
    state = result.state;
    broadcastPatch(prev, state);
    for (const ev of result.events) {
      server.broadcast({ v: PROTOCOL_VERSION, type: 'EVENT', seq: ++seqOut, payload: ev });
    }
    notify();
  }

  function broadcastPatch(from: GameState, to: GameState) {
    const ops = compare(from, to);
    if (ops.length === 0) return;
    server.broadcast({ v: PROTOCOL_VERSION, type: 'STATE_PATCH', seq: ++seqOut, payload: { ops } });
  }

  function notify() {
    for (const l of listeners) l(state);
  }

  function countSeated(s: GameState) {
    return s.seats.filter((x) => x !== null).length;
  }

  return {
    stop: () => { server.stop(); adv.stop(); deactivateKeepAwake(KEEP_AWAKE_TAG); },
    applyLocalIntent: (intent) => {
      const prev = state;
      const r = reduce(state, intent);
      if (!r.ok) return;
      state = r.state;
      broadcastPatch(prev, state);
      notify();
    },
    getState: () => state,
    onStateChange: (l) => {
      listeners.push(l);
      return () => {
        const i = listeners.indexOf(l);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
  };
}
