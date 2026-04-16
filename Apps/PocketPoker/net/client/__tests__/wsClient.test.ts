let capturedCallback: any = null;
type MockSocket = {
  write: jest.Mock;
  destroy: jest.Mock;
  on: jest.Mock;
  _handlers: Record<string, any>;
  _emit: (event: string, ...args: any[]) => void;
};
const mockSocket: MockSocket = {
  write: jest.fn(),
  destroy: jest.fn(),
  on: jest.fn((event: string, handler: any) => {
    mockSocket._handlers[event] = handler;
    return mockSocket;
  }),
  _handlers: {} as Record<string, any>,
  _emit: (event: string, ...args: any[]) => mockSocket._handlers[event]?.(...args),
};

jest.mock('react-native-tcp-socket', () => ({
  __esModule: true,
  default: {
    createConnection: (_opts: any, cb: any) => {
      capturedCallback = cb;
      return mockSocket;
    },
  },
}));

import { connect } from '../wsClient';

beforeEach(() => {
  mockSocket.write.mockClear();
  mockSocket.destroy.mockClear();
  Object.keys(mockSocket._handlers).forEach((k) => delete mockSocket._handlers[k]);
  mockSocket.on.mockImplementation((event: string, handler: any) => {
    mockSocket._handlers[event] = handler;
    return mockSocket;
  });
});

test('send writes newline-framed JSON to socket', () => {
  const client = connect({ host: '127.0.0.1', port: 8080 });
  client.send({ v: 1, type: 'HEARTBEAT', seq: 1, payload: {} });
  expect(mockSocket.write).toHaveBeenCalledWith(expect.stringContaining('HEARTBEAT'));
  expect(mockSocket.write.mock.calls[0][0]).toMatch(/\n$/);
});

test('inbound line triggers onMessage listener', () => {
  const client = connect({ host: '127.0.0.1', port: 8080 });
  const received: any[] = [];
  client.onMessage((m) => received.push(m));

  const payload = { v: 1, type: 'HEARTBEAT', seq: 2, payload: {} };
  mockSocket._emit('data', Buffer.from(JSON.stringify(payload) + '\n'));

  expect(received.length).toBe(1);
  expect(received[0].type).toBe('HEARTBEAT');
});

test('close fires close listeners', () => {
  const client = connect({ host: '127.0.0.1', port: 8080 });
  let closed = false;
  client.onClose(() => { closed = true; });
  mockSocket._emit('close');
  expect(closed).toBe(true);
});

test('close() destroys socket', () => {
  const client = connect({ host: '127.0.0.1', port: 8080 });
  client.close();
  expect(mockSocket.destroy).toHaveBeenCalled();
});
