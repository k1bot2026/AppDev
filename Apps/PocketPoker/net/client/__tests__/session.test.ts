let capturedMsgHandler: ((m: any) => void) | null = null;
let capturedCloseHandler: (() => void) | null = null;
const mockSend = jest.fn();
const mockClose = jest.fn();

jest.mock('../wsClient', () => ({
  connect: () => ({
    send: mockSend,
    close: mockClose,
    onMessage: (l: any) => { capturedMsgHandler = l; return () => {}; },
    onClose: (l: any) => { capturedCloseHandler = l; return () => {}; },
  }),
}));

import { startClientSession } from '../session';
import type { GameState } from '@/engine';

const minState = { phase: 'lobby', seats: [] } as unknown as GameState;

beforeEach(() => {
  mockSend.mockClear();
  mockClose.mockClear();
  capturedMsgHandler = null;
  capturedCloseHandler = null;
});

test('sends HELLO on connect', () => {
  startClientSession({
    host: '192.168.1.1', port: 8080,
    hello: { playerName: 'Alice', avatarId: 'a', color: '#f00', deviceId: 'd1' },
    onState: () => {},
  });
  expect(mockSend).toHaveBeenCalledWith(expect.objectContaining({ type: 'HELLO' }));
});

test('WELCOME message populates state and calls onWelcome', () => {
  let gotState: GameState | null = null;
  let gotPlayerId = '';
  startClientSession({
    host: '192.168.1.1', port: 8080,
    hello: { playerName: 'Alice', avatarId: 'a', color: '#f00', deviceId: 'd1' },
    onState: (s) => { gotState = s; },
    onWelcome: (pid) => { gotPlayerId = pid; },
  });

  capturedMsgHandler!({
    v: 1, type: 'WELCOME', seq: 1,
    payload: { assignedPlayerId: 'p1', assignedSeat: 0, fullState: minState },
  });

  expect(gotState).toBe(minState);
  expect(gotPlayerId).toBe('p1');
});

test('STATE_PATCH applies JSON patch to state', () => {
  const states: GameState[] = [];
  startClientSession({
    host: '192.168.1.1', port: 8080,
    hello: { playerName: 'Alice', avatarId: 'a', color: '#f00', deviceId: 'd1' },
    onState: (s) => states.push(s),
  });

  // First set state via WELCOME
  capturedMsgHandler!({
    v: 1, type: 'WELCOME', seq: 1,
    payload: { assignedPlayerId: 'p1', assignedSeat: 0, fullState: { ...minState, phase: 'lobby' } },
  });

  // Then apply a patch that changes phase to preflop
  capturedMsgHandler!({
    v: 1, type: 'STATE_PATCH', seq: 2,
    payload: { ops: [{ op: 'replace', path: '/phase', value: 'preflop' }] },
  });

  expect(states[states.length - 1].phase).toBe('preflop');
});

test('seq gap triggers REQUEST_SNAPSHOT', () => {
  startClientSession({
    host: '192.168.1.1', port: 8080,
    hello: { playerName: 'Alice', avatarId: 'a', color: '#f00', deviceId: 'd1' },
    onState: () => {},
  });

  // Set state via WELCOME (seq 1)
  capturedMsgHandler!({
    v: 1, type: 'WELCOME', seq: 1,
    payload: { assignedPlayerId: 'p1', assignedSeat: 0, fullState: minState },
  });

  mockSend.mockClear();
  // Jump to seq 5 (gap)
  capturedMsgHandler!({
    v: 1, type: 'STATE_PATCH', seq: 5,
    payload: { ops: [] },
  });

  expect(mockSend).toHaveBeenCalledWith(expect.objectContaining({ type: 'REQUEST_SNAPSHOT' }));
});

test('disconnect fires onDisconnect', () => {
  let disconnected = false;
  startClientSession({
    host: '192.168.1.1', port: 8080,
    hello: { playerName: 'Alice', avatarId: 'a', color: '#f00', deviceId: 'd1' },
    onState: () => {},
    onDisconnect: () => { disconnected = true; },
  });
  capturedCloseHandler!();
  expect(disconnected).toBe(true);
});
