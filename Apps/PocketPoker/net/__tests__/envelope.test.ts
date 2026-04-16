import { encode, decode, PROTOCOL_VERSION } from '../types';

describe('envelope', () => {
  it('round-trips a WELCOME message', () => {
    const msg = {
      v: PROTOCOL_VERSION,
      type: 'WELCOME' as const,
      seq: 1,
      payload: { assignedPlayerId: 'p1', assignedSeat: 0, fullState: { phase: 'lobby' } as any },
    };
    const round = decode(encode(msg));
    expect(round).toEqual(msg);
  });

  it('decode returns null on invalid JSON', () => {
    expect(decode('not json')).toBeNull();
  });
});
