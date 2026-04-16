import { computePotsFromContributions } from '../sidePots';

describe('computePotsFromContributions', () => {
  it('returns a single main pot when everyone contributed equally', () => {
    const pots = computePotsFromContributions([
      { seatIndex: 0, amount: 100, inHand: true },
      { seatIndex: 1, amount: 100, inHand: true },
      { seatIndex: 2, amount: 100, inHand: true },
    ]);
    expect(pots).toEqual([{ amount: 300, eligibleSeats: [0, 1, 2] }]);
  });

  it('creates side pot when one player is all-in short', () => {
    const pots = computePotsFromContributions([
      { seatIndex: 0, amount: 40, inHand: true },
      { seatIndex: 1, amount: 100, inHand: true },
      { seatIndex: 2, amount: 100, inHand: true },
    ]);
    expect(pots).toEqual([
      { amount: 120, eligibleSeats: [0, 1, 2] },
      { amount: 120, eligibleSeats: [1, 2] },
    ]);
  });

  it('handles two short all-ins at different levels', () => {
    const pots = computePotsFromContributions([
      { seatIndex: 0, amount: 20, inHand: true },
      { seatIndex: 1, amount: 50, inHand: true },
      { seatIndex: 2, amount: 100, inHand: true },
      { seatIndex: 3, amount: 100, inHand: true },
    ]);
    expect(pots).toEqual([
      { amount: 80, eligibleSeats: [0, 1, 2, 3] },
      { amount: 90, eligibleSeats: [1, 2, 3] },
      { amount: 100, eligibleSeats: [2, 3] },
    ]);
  });

  it('folded player forfeits their contribution but stays in pot math', () => {
    const pots = computePotsFromContributions([
      { seatIndex: 0, amount: 100, inHand: false },
      { seatIndex: 1, amount: 100, inHand: true },
      { seatIndex: 2, amount: 100, inHand: true },
    ]);
    expect(pots).toEqual([{ amount: 300, eligibleSeats: [1, 2] }]);
  });
});
