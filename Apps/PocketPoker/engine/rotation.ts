import type { GameState, Seat } from './types';

export function activeSeatIndices(state: GameState): number[] {
  return state.seats
    .map((s, i) => (s && (s.status === 'active' || s.status === 'allIn')) ? i : -1)
    .filter((i) => i >= 0);
}

export function inHandSeatIndices(state: GameState): number[] {
  return state.seats
    .map((s, i) => (s && s.status !== 'folded' && s.status !== 'sittingOut' && s.status !== 'disconnected') ? i : -1)
    .filter((i) => i >= 0);
}

export function nextSeatFrom(state: GameState, from: number): number | null {
  const eligible = state.seats
    .map((s, i) => (s && s.status === 'active') ? i : -1)
    .filter((i) => i >= 0);
  if (eligible.length === 0) return null;
  for (let step = 1; step <= state.seats.length; step++) {
    const candidate = (from + step) % state.seats.length;
    if (eligible.includes(candidate)) return candidate;
  }
  return null;
}

export function seatOrDie(state: GameState, idx: number): Seat {
  const s = state.seats[idx];
  if (!s) throw new Error(`No seat at index ${idx}`);
  return s;
}
