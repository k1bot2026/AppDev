import TcpSocket from 'react-native-tcp-socket';
import { encode, decode, type ClientMessage, type HostMessage } from '../types';

export type WsClient = {
  send: (msg: ClientMessage) => void;
  close: () => void;
  onMessage: (l: (m: HostMessage) => void) => () => void;
  onClose: (l: () => void) => () => void;
};

export function connect({ host, port }: { host: string; port: number }): WsClient {
  const socket = TcpSocket.createConnection({ host, port }, () => {});
  let buffer = '';
  const msgListeners: Array<(m: HostMessage) => void> = [];
  const closeListeners: Array<() => void> = [];

  socket.on('data', (chunk: any) => {
    buffer += chunk.toString();
    let idx: number;
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      const msg = decode<HostMessage>(line);
      if (msg) for (const l of msgListeners) l(msg);
    }
  });
  socket.on('close', () => { for (const l of closeListeners) l(); });
  socket.on('error', () => { /* close will fire */ });

  return {
    send: (msg) => { try { socket.write(encode(msg) + '\n'); } catch {} },
    close: () => { try { socket.destroy(); } catch {} },
    onMessage: (l) => {
      msgListeners.push(l);
      return () => { const i = msgListeners.indexOf(l); if (i >= 0) msgListeners.splice(i, 1); };
    },
    onClose: (l) => {
      closeListeners.push(l);
      return () => { const i = closeListeners.indexOf(l); if (i >= 0) closeListeners.splice(i, 1); };
    },
  };
}
