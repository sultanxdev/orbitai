interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  backend?: "redis" | "memory";
}

export class FixedWindowRateLimiter {
  private readonly hits = new Map<string, Bucket>();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly maxKeys: number;

  constructor(options: { maxRequests: number; windowMs: number; maxKeys?: number }) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
    this.maxKeys = options.maxKeys ?? 5000;
  }

  check(key: string, now: number = Date.now()): RateLimitResult {
    if (this.hits.size >= this.maxKeys) {
      this.prune(now);
    }

    const existing = this.hits.get(key);
    if (!existing || existing.resetAt <= now) {
      const resetAt = now + this.windowMs;
      this.hits.set(key, { count: 1, resetAt });
      return {
        allowed: true,
        remaining: Math.max(0, this.maxRequests - 1),
        resetAt,
        backend: "memory",
      };
    }

    if (existing.count >= this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: existing.resetAt,
        backend: "memory",
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - existing.count),
      resetAt: existing.resetAt,
      backend: "memory",
    };
  }

  prune(now: number = Date.now()): void {
    for (const [k, bucket] of this.hits.entries()) {
      if (bucket.resetAt <= now) {
        this.hits.delete(k);
      }
    }
    while (this.hits.size >= this.maxKeys) {
      const oldestKey = this.hits.keys().next().value;
      if (oldestKey === undefined) break;
      this.hits.delete(oldestKey);
    }
  }
}

export interface DistributedRateLimiterOptions {
  namespace: string;
  maxRequests: number;
  windowMs: number;
  maxKeys?: number;
  redisUrl?: string;
  redisToken?: string;
  fetchImpl?: typeof fetch;
}

export class DistributedRateLimiter {
  private readonly namespace: string;
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly fallback: FixedWindowRateLimiter;
  private readonly redisUrl?: string;
  private readonly redisToken?: string;
  private readonly fetchImpl?: typeof fetch;

  constructor(options: DistributedRateLimiterOptions) {
    this.namespace = options.namespace;
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
    this.fallback = new FixedWindowRateLimiter({
      maxRequests: options.maxRequests,
      windowMs: options.windowMs,
      maxKeys: options.maxKeys,
    });
    this.redisUrl = options.redisUrl;
    this.redisToken = options.redisToken;
    this.fetchImpl = options.fetchImpl;
  }

  private getRedisConfig(): { url: string; token: string } | null {
    const url = (this.redisUrl ?? process.env.UPSTASH_REDIS_REST_URL)?.trim();
    const token = (this.redisToken ?? process.env.UPSTASH_REDIS_REST_TOKEN)?.trim();
    if (!url || !token) return null;
    return { url: url.replace(/\/+$/, ""), token };
  }

  async check(key: string, now: number = Date.now()): Promise<RateLimitResult> {
    const redis = this.getRedisConfig();
    if (!redis) {
      return this.fallback.check(key, now);
    }

    const windowBucket = Math.floor(now / this.windowMs);
    const redisKey = `ratelimit:${this.namespace}:${key}:${windowBucket}`;
    const ttlSec = Math.max(1, Math.ceil(this.windowMs / 1000));
    const resetAt = (windowBucket + 1) * this.windowMs;

    try {
      const doFetch = this.fetchImpl ?? fetch;
      const response = await doFetch(`${redis.url}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redis.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", redisKey],
          ["EXPIRE", redisKey, ttlSec],
        ]),
      });

      if (!response.ok) {
        console.warn("[rate-limit] Upstash returned non-OK status:", response.status);
        return this.fallback.check(key, now);
      }

      const payload = (await response.json()) as Array<{ result?: unknown; error?: string }>;
      const rawCount = Number(payload?.[0]?.result);
      if (!Number.isFinite(rawCount) || rawCount <= 0) {
        return this.fallback.check(key, now);
      }

      return {
        allowed: rawCount <= this.maxRequests,
        remaining: Math.max(0, this.maxRequests - rawCount),
        resetAt,
        backend: "redis",
      };
    } catch (err) {
      console.warn("[rate-limit] Distributed limiter error, falling back to memory:", err);
      return this.fallback.check(key, now);
    }
  }
}

export const demoRateLimiter = new FixedWindowRateLimiter({
  maxRequests: 10,
  windowMs: 60 * 60 * 1000,
});

export const distributedDemoRateLimiter = new DistributedRateLimiter({
  namespace: "demo-token",
  maxRequests: 10,
  windowMs: 60 * 60 * 1000,
});

export async function checkDemoRateLimit(
  key: string,
  now: number = Date.now()
): Promise<RateLimitResult> {
  return distributedDemoRateLimiter.check(key, now);
}
