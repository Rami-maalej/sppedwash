type Bucket = { count: number; resetAt: number };

type RateLimitStore = Map<string, Bucket>;

function getStore(): RateLimitStore {
  const g = globalThis as typeof globalThis & { __swRateLimit?: RateLimitStore };
  if (!g.__swRateLimit) g.__swRateLimit = new Map();
  return g.__swRateLimit;
}

export type RateLimitResult = { ok: boolean; remaining: number; resetAt: number };

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const store = getStore();
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    const bucket = { count: 1, resetAt: now + windowMs };
    store.set(key, bucket);
    return { ok: true, remaining: limit - 1, resetAt: bucket.resetAt };
  }

  if (existing.count >= limit) {
    return { ok: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { ok: true, remaining: limit - existing.count, resetAt: existing.resetAt };
}

export function resetRateLimitForTests() {
  getStore().clear();
}
