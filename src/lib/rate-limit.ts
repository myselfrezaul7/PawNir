interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;
const PRUNE_INTERVAL_MS = 30_000;
let lastPruneAt = 0;

function pruneExpiredBuckets(now: number, maxWindowMs: number): void {
  if (now - lastPruneAt < PRUNE_INTERVAL_MS && buckets.size < MAX_BUCKETS) return;
  lastPruneAt = now;
  for (const [key, bucket] of buckets) {
    const active = bucket.timestamps.filter((ts) => now - ts < maxWindowMs);
    if (active.length === 0) {
      buckets.delete(key);
    } else if (active.length !== bucket.timestamps.length) {
      bucket.timestamps = active;
    }
  }
}

/**
 * Bounded in-memory sliding-window rate limiter for route-handler abuse prevention.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 60_000,
): { allowed: boolean; retryAfterMs: number } {
  const now = Date.now();
  pruneExpiredBuckets(now, Math.max(windowMs, 60_000));

  const existing = buckets.get(key);
  const timestamps = existing ? existing.timestamps.filter((ts) => now - ts < windowMs) : [];

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] ?? now;
    // Refresh insertion order for basic LRU fairness
    if (existing) buckets.delete(key);
    buckets.set(key, { timestamps });
    return { allowed: false, retryAfterMs: Math.max(1, windowMs - (now - oldest)) };
  }

  timestamps.push(now);
  if (existing) {
    buckets.delete(key);
  } else if (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey !== undefined) buckets.delete(oldestKey);
  }
  buckets.set(key, { timestamps });
  return { allowed: true, retryAfterMs: 0 };
}
