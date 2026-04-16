import * as fastJsonPatch from 'fast-json-patch';
import { nanoid } from 'nanoid';

describe('deps', () => {
  it('fast-json-patch is importable', () => {
    expect(typeof fastJsonPatch.applyPatch).toBe('function');
  });

  it('nanoid generates unique-ish ids', () => {
    const a = nanoid();
    const b = nanoid();
    expect(a).not.toEqual(b);
    expect(a.length).toBeGreaterThan(10);
  });
});
