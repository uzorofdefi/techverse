
import "server-only";
import { getDB } from "./client";

export interface GitHubDeveloper {
  databaseId: number;
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
}

export async function saveDeveloper(
  developer: GitHubDeveloper
) {
  const db = getDB();

  const result = await db.sql`
    INSERT INTO developer_profiles (
      github_id,
      github_username,
      display_name,
      avatar_url,
      bio
    )
    VALUES (
      ${developer.databaseId},
      ${developer.login},
      ${developer.name},
      ${developer.avatarUrl},
      ${developer.bio}
    )
    ON CONFLICT (github_id)
    DO UPDATE SET
      github_username = EXCLUDED.github_username,
      display_name = EXCLUDED.display_name,
      avatar_url = EXCLUDED.avatar_url,
      bio = EXCLUDED.bio,
      updated_at = NOW()
    RETURNING id, github_username
  `;

 return result[0];
}
