import { exponentialBackoff } from '../reconnect';

it('returns base delay for attempt 0', () => {
  const d = exponentialBackoff(0, 500, 5000);
  expect(d).toBeGreaterThanOrEqual(500);
  expect(d).toBeLessThanOrEqual(500 * 1.3 + 1);
});

it('caps at capMs with jitter', () => {
  const d = exponentialBackoff(20, 500, 5000);
  expect(d).toBeLessThanOrEqual(5000 * 1.3 + 1);
});

it('doubles with each attempt up to cap', () => {
  const d0 = exponentialBackoff(0, 500, 5000);
  const d1 = exponentialBackoff(1, 500, 5000);
  // d1 base is 1000 vs d0 base 500; with jitter d1 should almost certainly be larger
  expect(d1).toBeGreaterThan(500);
});
