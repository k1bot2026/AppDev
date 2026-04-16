import type { SidePot } from './types';

type Contribution = { seatIndex: number; amount: number; inHand: boolean };

export function computePotsFromContributions(contributions: Contribution[]): SidePot[] {
  const sorted = [...contributions].filter((c) => c.amount > 0).sort((a, b) => a.amount - b.amount);
  if (sorted.length === 0) return [];
  const pots: SidePot[] = [];
  let prevLevel = 0;
  let remaining = [...sorted];

  while (remaining.length > 0) {
    const level = remaining[0]!.amount;
    const layer = level - prevLevel;
    if (layer > 0) {
      const potAmount = layer * remaining.length;
      const eligible = remaining.filter((c) => c.inHand).map((c) => c.seatIndex).sort((a, b) => a - b);
      if (eligible.length > 0) {
        pots.push({ amount: potAmount, eligibleSeats: eligible });
      } else {
        if (pots.length > 0) pots[pots.length - 1]!.amount += potAmount;
      }
    }
    prevLevel = level;
    remaining = remaining.filter((c) => c.amount > level);
  }
  return _mergeAdjacentSamePot(pots);
}

function _mergeAdjacentSamePot(pots: SidePot[]): SidePot[] {
  if (pots.length < 2) return pots;
  const out: SidePot[] = [];
  for (const p of pots) {
    const last = out[out.length - 1];
    if (last && _sameEligible(last.eligibleSeats, p.eligibleSeats)) {
      last.amount += p.amount;
    } else {
      out.push({ ...p });
    }
  }
  return out;
}

function _sameEligible(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
