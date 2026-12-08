import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasRedis =
  Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
  Boolean(process.env.UPSTASH_REDIS_REST_TOKEN);

const redis = hasRedis ? Redis.fromEnv() : null;

function createLimiter(
  requests: number,
  window: `${number} ${"s" | "m" | "h"}`,
  prefix: string
) {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(requests, window),
    prefix: `sourabhlabs:${prefix}`,
  });
}

export const limiters = {
  login: createLimiter(5, "15 m", "login"),
  contact: createLimiter(3, "15 m", "contact"),
  download: createLimiter(30, "1 m", "download"),
  vote: createLimiter(20, "1 m", "vote"),
};

export async function enforceRateLimit(
  bucket: keyof typeof limiters,
  identifier: string
): Promise<{ ok: boolean; reset?: number }> {
  const limiter = limiters[bucket];
  if (!limiter) return { ok: true };
  const result = await limiter.limit(identifier);
  return { ok: result.success, reset: result.reset };
}
