import "server-only";
import { getDB } from "./client";
import type { DeveloperStory } from "@/lib/ai/schema";

export async function saveDeveloperStory(
  developerId: string,
  year: number,
  story: DeveloperStory,
  githubSnapshot: unknown
) {
  const db = getDB();

  const result = await db.sql`
    INSERT INTO developer_stories (
      developer_id,
      year,
      title,
      developer_personality,
      story_data,
      github_snapshot,
      is_public
    )
    VALUES (
      ${developerId},
      ${year},
      ${story.title},
      ${story.developerPersonality.name},
      ${JSON.stringify(story)}::jsonb,
      ${JSON.stringify(githubSnapshot)}::jsonb,
      FALSE
    )
    RETURNING id, share_id, created_at
  `;

  return result[0];
}

export async function getDeveloperStory(storyId: string) {
  const db = getDB();

  const result = await db.sql`
    SELECT
      id,
      developer_id,
      year,
      title,
      story_data,
      github_snapshot,
      share_id,
      is_public,
      published_at
    FROM developer_stories
    WHERE id = ${storyId}::uuid
    LIMIT 1
  `;

  return result[0] ?? null;
}
export async function getCachedDeveloperStory(
  developerId: string,
  year: number,
  githubSnapshot: unknown
) {
  const db = getDB();

  const result = await db.sql`
    SELECT
      id,
      share_id,
      story_data,
      github_snapshot,
      created_at
    FROM developer_stories
    WHERE developer_id = ${developerId}::uuid
      AND year = ${year}
      AND github_snapshot = ${JSON.stringify(githubSnapshot)}::jsonb
      AND created_at >= NOW() - INTERVAL '24 hours'
    ORDER BY created_at DESC
    LIMIT 1
  `;

  return result[0] ?? null;
}