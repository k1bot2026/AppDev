import { applyPatch, type Operation } from 'fast-json-patch';
import { connect } from './wsClient';
import { PROTOCOL_VERSION, type ClientMessage, type HostMessage } from '../types';
import type { GameState, Intent } from '@/engine';

export type ClientSessionOptions = {
  host: string;
  port: number;
  hello: { playerName: string; avatarId: string; color: string; deviceId: string; pin?: string };
  onState: (s: GameState) => void;
  onError?: (code: string, message: string) => void;
  onWelcome?: (playerId: string, initial: GameState) => void;
  onDisconnect?: () => void;
};

export type ClientSession = {
  sendIntent: (intent: Intent) => void;
  close: () => void;
  requestSnapshot: () => void;
};

export function startClientSession(opts: ClientSessionOptions): ClientSession {
  const ws = connect({ host: opts.host, port: opts.port });
  let state: GameState | null = null;
  let lastSeq = 0;
  let seqOut = 0;

  ws.onMessage((msg: HostMessage) => {
    if (msg.seq && msg.seq > lastSeq + 1 && msg.type !== 'WELCOME' && msg.type !== 'STATE_SNAPSHOT') {
      ws.send({ v: PROTOCOL_VERSION, type: 'REQUEST_SNAPSHOT', seq: ++seqOut, payload: {} });
    }
    lastSeq = msg.seq;
    switch (msg.type) {
      case 'WELCOME':
        state = msg.payload.fullState;
        opts.onWelcome?.(msg.payload.assignedPlayerId, state);
        opts.onState(state);
        break;
      case 'STATE_SNAPSHOT':
        state = msg.payload.state;
        opts.onState(state);
        break;
      case 'STATE_PATCH':
        if (state) {
          state = applyPatch(state, msg.payload.ops as Operation[], false, false).newDocument;
          opts.onState(state);
        }
        break;
      case 'ERROR':
        opts.onError?.(msg.payload.code, msg.payload.message);
        break;
      case 'REJECT':
        opts.onError?.('REJECTED', msg.payload.reason);
        ws.close();
        break;
      case 'EVENT':
      case 'HEARTBEAT':
        break;
    }
  });
  ws.onClose(() => opts.onDisconnect?.());

  ws.send({ v: PROTOCOL_VERSION, type: 'HELLO', seq: ++seqOut, payload: opts.hello });

  return {
    sendIntent: (intent) => ws.send({ v: PROTOCOL_VERSION, type: 'INTENT', seq: ++seqOut, payload: intent }),
    close: () => ws.close(),
    requestSnapshot: () => ws.send({ v: PROTOCOL_VERSION, type: 'REQUEST_SNAPSHOT', seq: ++seqOut, payload: {} }),
  };
}
