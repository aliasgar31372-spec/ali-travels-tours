export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();

export function checkRateLimit(
  key: string,
  maxRequests = 15,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const entry = buckets.get(key) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    buckets.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      resetAt: oldest + windowMs,
    };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });

  // Opportunistic cleanup to keep memory bounded
  if (buckets.size > 5_000) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.every((ts) => ts <= windowStart)) {
        buckets.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    resetAt: now + windowMs,
  };
}

export function getClientIdentifier(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "anonymous-local";
}

export function resetRateLimitsForTest() {
  buckets.clear();
}
