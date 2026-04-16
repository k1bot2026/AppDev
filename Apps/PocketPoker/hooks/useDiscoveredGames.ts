import { useState, useEffect, useRef } from 'react';
import { createDiscovery, type DiscoveredGame } from '@/net/client/discovery';

export function useDiscoveredGames() {
  const [games, setGames] = useState<DiscoveredGame[]>([]);
  const discoveryRef = useRef<ReturnType<typeof createDiscovery> | null>(null);

  useEffect(() => {
    const discovery = createDiscovery();
    discoveryRef.current = discovery;
    const unsub = discovery.onGamesChange(setGames);
    discovery.start();
    return () => {
      unsub();
      discovery.stop();
    };
  }, []);

  return games;
}
