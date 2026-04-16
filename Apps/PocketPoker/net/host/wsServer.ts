import TcpSocket from 'react-native-tcp-socket';
import { encode, decode, type ClientMessage, type HostMessage } from '../types';

export type ClientHandle = {
  id: string;
  send: (msg: HostMessage) => void;
  close: () => void;
};

export type HostServerOptions = {
  port: number;
  onConnect: (client: ClientHandle) => void;
  onMessage: (client: ClientHandle, msg: ClientMessage) => void;
  onDisconnect: (client: ClientHandle) => void;
  onError?: (err: Error) => void;
};

export type HostServer = {
  stop: () => void;
  broadcast: (msg: HostMessage) => void;
  clientCount: () => number;
};

export function startHostServer(opts: HostServerOptions): HostServer {
  let nextId = 1;
  const clients: Map<string, ClientHandle & { _raw: any; _buffer: string }> = new Map();

  const server = TcpSocket.createServer((socket) => {
    const id = `c${nextId++}`;
    const handle: ClientHandle & { _raw: any; _buffer: string } = {
      id,
      _raw: socket,
      _buffer: '',
      send: (msg) => {
        try {
          socket.write(encode(msg) + '\n');
        } catch {
          // Swallow; the disconnect handler will fire.
        }
      },
      close: () => {
        try { socket.destroy(); } catch {}
      },
    };
    clients.set(id, handle);
    opts.onConnect(handle);

    socket.on('data', (chunk: any) => {
      handle._buffer += chunk.toString();
      let idx: number;
      while ((idx = handle._buffer.indexOf('\n')) >= 0) {
        const line = handle._buffer.slice(0, idx);
        handle._buffer = handle._buffer.slice(idx + 1);
        if (!line) continue;
        const msg = decode<ClientMessage>(line);
        if (msg) opts.onMessage(handle, msg);
      }
    });
    socket.on('close', () => { clients.delete(id); opts.onDisconnect(handle); });
    socket.on('error', (err: Error) => { opts.onError?.(err); });
  });

  server.listen({ port: opts.port, host: '0.0.0.0' });

  return {
    stop: () => { for (const c of clients.values()) c.close(); server.close(); },
    broadcast: (msg) => { for (const c of clients.values()) c.send(msg); },
    clientCount: () => clients.size,
  };
}
