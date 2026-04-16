export function exponentialBackoff(attempt: number, baseMs = 500, capMs = 5000): number {
  const exp = Math.min(capMs, baseMs * 2 ** attempt);
  const jitter = Math.random() * (exp * 0.3);
  return exp + jitter;
}
