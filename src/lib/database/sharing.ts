import "server-only";

import { getDB } from "./client";

export async function publishExperience(
  storyId: string,
  shareId: string
) {
  const db = getDB();

  const result = await db.sql`
    UPDATE developer_stories
    SET
      is_public = TRUE,
      published_at = COALESCE(published_at, NOW())
    WHERE id = ${storyId}::uuid
      AND share_id = ${shareId}::uuid
      AND github_snapshot IS NOT NULL
    RETURNING share_id, published_at
  `;

  return result[0] ?? null;
}

export async function getPublicExperience(
  shareId: string
) {
  const db = getDB();

  const result = await db.sql`
    SELECT
      s.id AS story_id,
      s.share_id,
      s.year,
      s.story_data,
      s.github_snapshot,
      s.published_at,
      p.github_username
    FROM developer_stories s
    JOIN developer_profiles p
      ON p.id = s.developer_id
    WHERE s.share_id = ${shareId}::uuid
      AND s.is_public = TRUE
      AND s.github_snapshot IS NOT NULL
    LIMIT 1
  `;

  return result[0] ?? null;
}