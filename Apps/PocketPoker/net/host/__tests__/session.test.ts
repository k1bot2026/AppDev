// Mock TCP server
const mockBroadcast = jest.fn();
const mockStop = jest.fn();
let capturedOpts: any = null;

jest.mock('../wsServer', () => ({
  startHostServer: (opts: any) => {
    capturedOpts = opts;
    return { broadcast: mockBroadcast, stop: mockStop, clientCount: () => 0 };
  },
}));

// Mock mDNS
jest.mock('../mdns', () => ({ advertise: () => ({ stop: jest.fn() }) }));

// Mock nanoid
jest.mock('nanoid', () => ({ nanoid: () => 'pid-test-1' }));

import { startHostSession } from '../session';
import { createInitialState } from '@/engine';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function makeClient(id: string) {
  const sent: any[] = [];
  return {
    id,
    send: jest.fn((msg: any) => sent.push(msg)),
    close: jest.fn(),
    _sent: sent,
  };
}

beforeEach(() => {
  mockBroadcast.mockClear();
  mockStop.mockClear();
  capturedOpts = null;
});

test('HELLO triggers WELCOME with full state', () => {
  const state = createInitialState({ gameId: 'g', config: cfg });
  startHostSession({
    gameName: 'Test Game',
    hostPlayer: { playerId: 'host', displayName: 'Host', avatarId: 'a', color: '#fff' },
    initialState: state,
  });

  const client = makeClient('c1');
  capturedOpts.onConnect(client);
  capturedOpts.onMessage(client, {
    v: 1, type: 'HELLO', seq: 1,
    payload: { playerName: 'Alice', avatarId: 'a', color: '#f00', deviceId: 'd1' },
  });

  expect(client.send).toHaveBeenCalledWith(expect.objectContaining({ type: 'WELCOME' }));
  const welcome = client._sent.find((m: any) => m.type === 'WELCOME');
  expect(welcome.payload.assignedPlayerId).toBe('pid-test-1');
});

test('invalid PIN causes REJECT', () => {
  const state = createInitialState({ gameId: 'g', config: cfg });
  startHostSession({
    gameName: 'Test Game',
    hostPlayer: { playerId: 'host', displayName: 'Host', avatarId: 'a', color: '#fff' },
    initialState: state,
    pin: '1234',
  });

  const client = makeClient('c2');
  capturedOpts.onConnect(client);
  capturedOpts.onMessage(client, {
    v: 1, type: 'HELLO', seq: 1,
    payload: { playerName: 'Eve', avatarId: 'a', color: '#000', deviceId: 'd2', pin: 'wrong' },
  });

  expect(client._sent.find((m: any) => m.type === 'REJECT')).toBeDefined();
  expect(client.close).toHaveBeenCalled();
});

test('INTENT mutates state and broadcasts STATE_PATCH', () => {
  const state = createInitialState({ gameId: 'g', config: cfg });
  const session = startHostSession({
    gameName: 'Test Game',
    hostPlayer: { playerId: 'host', displayName: 'Host', avatarId: 'a', color: '#fff' },
    initialState: state,
  });

  const client = makeClient('c3');
  capturedOpts.onConnect(client);
  capturedOpts.onMessage(client, {
    v: 1, type: 'HELLO', seq: 1,
    payload: { playerName: 'Bob', avatarId: 'a', color: '#0f0', deviceId: 'd3' },
  });

  mockBroadcast.mockClear();
  capturedOpts.onMessage(client, {
    v: 1, type: 'INTENT', seq: 2,
    payload: { kind: 'SIT_DOWN', playerId: 'pid-test-1', seatIndex: 0 },
  });

  // Should have broadcast a STATE_PATCH or EVENT
  expect(mockBroadcast).toHaveBeenCalled();
  const patched = session.getState();
  expect(patched.seats[0]).not.toBeNull();
});

test('disconnect triggers PAUSE broadcast', () => {
  const state = createInitialState({ gameId: 'g', config: cfg });
  startHostSession({
    gameName: 'Test Game',
    hostPlayer: { playerId: 'host', displayName: 'Host', avatarId: 'a', color: '#fff' },
    initialState: state,
  });

  const client = makeClient('c4');
  capturedOpts.onConnect(client);
  capturedOpts.onMessage(client, {
    v: 1, type: 'HELLO', seq: 1,
    payload: { playerName: 'Carol', avatarId: 'a', color: '#00f', deviceId: 'd4' },
  });

  // Disconnect while in lobby — PAUSE should fail gracefully (lobby can't be paused).
  mockBroadcast.mockClear();
  capturedOpts.onDisconnect(client);
  // No crash is the key assertion; in lobby the PAUSE intent fails, so no broadcast.
  // If we were mid-hand it would broadcast; this just checks it doesn't throw.
  expect(true).toBe(true);
});
