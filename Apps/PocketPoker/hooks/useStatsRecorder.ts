import { useEffect, useRef } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { recordGameStarted, recordHand } from '@/services/stats';
import type { GameState } from '@/engine';

export function useStatsRecorder(myPlayerId: string | null) {
  const prev = useRef<GameState | null>(null);

  useEffect(() => {
    const unsub = useGameStore.subscribe((s) => {
      const state = s.state;
      if (!state) { prev.current = null; return; }
      const p = prev.current;
      if (!p) { prev.current = state; return; }

      if (state.handNumber > p.handNumber) {
        const myPrevSeat = p.seats.find((x) => x?.playerId === myPlayerId);
        const myNewSeat = state.seats.find((x) => x?.playerId === myPlayerId);
        if (myPrevSeat && myNewSeat) {
          const delta = myNewSeat.stack - myPrevSeat.stack;
          const wonSomething = delta > 0;
          const potEstimate = Math.abs(delta);
          recordHand({ won: wonSomething, potSize: potEstimate }).catch(() => {});
        }
      }
      prev.current = state;
    });
    return () => unsub();
  }, [myPlayerId]);
}

export function useGameSessionRecorder() {
  const didRecord = useRef(false);
  useEffect(() => {
    if (!didRecord.current) {
      didRecord.current = true;
      recordGameStarted().catch(() => {});
    }
  }, []);
}
