import Zeroconf from 'react-native-zeroconf';

const SERVICE_TYPE = 'pocketpoker';
const PROTOCOL = 'tcp';

export type MdnsAdvertiseOptions = {
  gameName: string;
  hostPlayer: string;
  port: number;
  playerCount: number;
  maxPlayers: number;
  version: string;
  requiresPin: boolean;
};

export type MdnsAdvertiser = { stop: () => void };

export function advertise(opts: MdnsAdvertiseOptions): MdnsAdvertiser {
  const z = new Zeroconf();
  z.publishService(SERVICE_TYPE, PROTOCOL, 'local.', opts.gameName, opts.port, {
    hostPlayer: opts.hostPlayer,
    playerCount: String(opts.playerCount),
    maxPlayers: String(opts.maxPlayers),
    version: opts.version,
    requiresPin: opts.requiresPin ? '1' : '0',
  });
  return {
    stop: () => {
      try { z.unpublishService(opts.gameName); } catch {}
      try { z.stop(); } catch {}
    },
  };
}
