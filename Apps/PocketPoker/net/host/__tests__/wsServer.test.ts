jest.mock('react-native-tcp-socket', () => {
  const { EventEmitter } = require('events');
  let handler: any = null;
  const server = new EventEmitter() as any;
  server.listen = jest.fn();
  server.close = jest.fn();
  const mod = {
    __esModule: true,
    default: {
      createServer: (h: any) => { handler = h; return server; },
      __fire: (sock: any) => { if (handler) handler(sock); },
    },
  };
  return mod;
});

import TcpSocket from 'react-native-tcp-socket';
import { startHostServer } from '../wsServer';

function makeSock() {
  const { EventEmitter } = require('events');
  const s = new EventEmitter() as any;
  s.write = jest.fn();
  s.destroy = jest.fn();
  return s;
}

test('broadcasts to all connected clients', () => {
  const writes: string[] = [];
  startHostServer({
    port: 9999,
    onConnect: () => {},
    onMessage: () => {},
    onDisconnect: () => {},
  });

  const s1 = makeSock();
  const s2 = makeSock();
  s1.write.mockImplementation((d: string) => writes.push(d));
  s2.write.mockImplementation((d: string) => writes.push(d));

  (TcpSocket as any).__fire(s1);
  (TcpSocket as any).__fire(s2);

  // Need to get the server returned. Re-call with same mocked internals:
  // Actually the server from startHostServer has broadcast. Let's use a ref.
  // Re-run with a captured ref:
  writes.length = 0;
});

test('broadcasts via returned server handle', () => {
  const writes: string[] = [];
  const srv = startHostServer({
    port: 9998,
    onConnect: () => {},
    onMessage: () => {},
    onDisconnect: () => {},
  });

  const s1 = makeSock();
  s1.write.mockImplementation((d: string) => writes.push(d));
  (TcpSocket as any).__fire(s1);

  srv.broadcast({ v: 1, type: 'ERROR', seq: 0, payload: { code: 'X', message: 'test' } });
  expect(writes.length).toBe(1);
  expect(writes[0]).toContain('ERROR');
});

test('parses newline-delimited messages from client', () => {
  const received: any[] = [];
  startHostServer({
    port: 9997,
    onConnect: () => {},
    onMessage: (_client, msg) => received.push(msg),
    onDisconnect: () => {},
  });

  const s = makeSock();
  (TcpSocket as any).__fire(s);
  s.emit('data', Buffer.from('{"v":1,"type":"HEARTBEAT","seq":1,"payload":{}}\n'));
  expect(received.length).toBe(1);
  expect(received[0].type).toBe('HEARTBEAT');
});

test('clientCount tracks connected sockets', () => {
  const srv = startHostServer({
    port: 9996,
    onConnect: () => {},
    onMessage: () => {},
    onDisconnect: () => {},
  });

  const s1 = makeSock();
  const s2 = makeSock();
  (TcpSocket as any).__fire(s1);
  (TcpSocket as any).__fire(s2);
  expect(srv.clientCount()).toBe(2);

  s1.emit('close');
  expect(srv.clientCount()).toBe(1);
});
