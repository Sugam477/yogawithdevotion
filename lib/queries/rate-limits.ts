import { db } from "@/lib/db";

/**
 * Counts one hit against a key in a single atomic statement: concurrent
 * requests can't both slip under the limit, as "read, then write" would allow.
 * An expired window restarts at one.
 */
export async function recordRateLimitHit(hashedKey: string, windowSeconds: number) {
  const [bucket] = await db.$queryRaw<{ hitCount: number; windowStartedAt: Date }[]>`
    INSERT INTO rate_limit_buckets (key, window_started_at, hit_count)
    VALUES (${hashedKey}, now(), 1)
    ON CONFLICT (key) DO UPDATE SET
      hit_count = CASE
        WHEN rate_limit_buckets.window_started_at <= now() - make_interval(secs => ${windowSeconds})
        THEN 1
        ELSE rate_limit_buckets.hit_count + 1
      END,
      window_started_at = CASE
        WHEN rate_limit_buckets.window_started_at <= now() - make_interval(secs => ${windowSeconds})
        THEN now()
        ELSE rate_limit_buckets.window_started_at
      END
    RETURNING hit_count AS "hitCount", window_started_at AS "windowStartedAt"
  `;
  return bucket;
}

/** Removes windows that ended long ago, so the table stays small. */
export async function deleteRateLimitBucketsOlderThan(cutoff: Date) {
  await db.rateLimitBucket.deleteMany({ where: { windowStartedAt: { lt: cutoff } } });
}
