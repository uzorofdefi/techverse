import "server-only";
import { getDB } from "./client";

export async function checkRateLimit(
  endpoint: string,
  identifier: string,
  limit: number,
  windowSeconds: number = 60
): Promise<boolean> {
  const db = getDB();

  const result = await db.sql`
    INSERT INTO api_rate_limits (
      endpoint,
      identifier,
      window_start,
      request_count
    )
    VALUES (
      ${endpoint},
      ${identifier},
      to_timestamp(
        floor(
          extract(epoch FROM NOW()) / ${windowSeconds}
        ) * ${windowSeconds}
      ),
      1
    )
    ON CONFLICT (
      endpoint,
      identifier,
      window_start
    )
    DO UPDATE SET
      request_count = api_rate_limits.request_count + 1
    WHERE api_rate_limits.request_count < ${limit}
    RETURNING request_count
  `;

  return result.length > 0;
}

export async function cleanupRateLimits() {
  const db = getDB();

  await db.sql`
    DELETE FROM api_rate_limits
    WHERE window_start < NOW() - INTERVAL '48 hours'
  `;
}