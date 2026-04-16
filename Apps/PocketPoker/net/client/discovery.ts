import Zeroconf from 'react-native-zeroconf';

export type DiscoveredGame = {
  name: string;
  host: string;
  port: number;
  txt: Record<string, string>;
};

export type Discovery = {
  start: () => void;
  stop: () => void;
  onGamesChange: (listener: (games: DiscoveredGame[]) => void) => () => void;
};

export function createDiscovery(): Discovery {
  const z = new Zeroconf();
  const listeners: Array<(g: DiscoveredGame[]) => void> = [];
  const known: Map<string, DiscoveredGame> = new Map();

  const emit = () => {
    const arr = [...known.values()];
    for (const l of listeners) l(arr);
  };

  z.on('resolved', (service: any) => {
    if (!service?.name) return;
    known.set(service.name, {
      name: service.name,
      host: service.host,
      port: service.port,
      txt: service.txt ?? {},
    });
    emit();
  });
  z.on('remove', (name: string) => { known.delete(name); emit(); });

  return {
    start: () => z.scan('pocketpoker', 'tcp', 'local.'),
    stop: () => { z.stop(); },
    onGamesChange: (l) => {
      listeners.push(l);
      return () => {
        const i = listeners.indexOf(l);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
  };
}
