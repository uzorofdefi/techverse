
import "server-only";
import { getDB } from "./client";
import { analyzeActivity } from "@/lib/github/analyze";

export interface GitHubContributions {
  totalCommitContributions: number;
  totalPullRequestContributions: number;
  totalIssueContributions: number;
  totalRepositoryContributions: number;
  totalPullRequestReviewContributions: number;

  contributionCalendar: {
    totalContributions: number;
    weeks: {
      contributionDays: {
        date: string;
        contributionCount: number;
      }[];
    }[];
  };

  commitContributionsByRepository: {
    repository: {
      nameWithOwner: string;
      stargazerCount: number;
      primaryLanguage: {
        name: string;
        color: string | null;
      } | null;
    };
    contributions: {
      totalCount: number;
    };
  }[];
}

export async function saveDeveloperStats(
  developerId: string,
  year: number,
  collection: GitHubContributions
) {
  const db = getDB();

  const days = collection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .filter((day) => day.date.startsWith(`${year}-`));

  const activity = analyzeActivity(days);

  const repositories =
    collection.commitContributionsByRepository;

  const totalStars = repositories.reduce(
    (sum, item) => sum + item.repository.stargazerCount,
    0
  );

  const languages: Record<string, number> = {};

  for (const item of repositories) {
    const language = item.repository.primaryLanguage?.name;

    if (language) {
      languages[language] =
        (languages[language] || 0) +
        item.contributions.totalCount;
    }
  }

  const topLanguage =
    Object.entries(languages).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0] ?? null;

  const activityData = {
  ...activity,
  languages,
  repositories,
  contributionDays: days,
  pullRequestReviews:
    collection.totalPullRequestReviewContributions,
  coverage: "Publicly accessible GitHub activity",
  githubSnapshot: {
    developer: {
      contributionsCollection: collection,
    },
  },
};

  const result = await db.sql`
    INSERT INTO developer_stats (
      developer_id,
      year,
      total_commits,
      total_repositories,
      total_pull_requests,
      total_issues,
      total_stars,
      top_language,
      activity_data
    )
    VALUES (
      ${developerId},
      ${year},
      ${collection.totalCommitContributions},
      ${collection.totalRepositoryContributions},
      ${collection.totalPullRequestContributions},
      ${collection.totalIssueContributions},
      ${totalStars},
      ${topLanguage},
      ${JSON.stringify(activityData)}::jsonb
    )
    ON CONFLICT (developer_id, year)
    DO UPDATE SET
      total_commits = EXCLUDED.total_commits,
      total_repositories = EXCLUDED.total_repositories,
      total_pull_requests = EXCLUDED.total_pull_requests,
      total_issues = EXCLUDED.total_issues,
      total_stars = EXCLUDED.total_stars,
      top_language = EXCLUDED.top_language,
      activity_data = EXCLUDED.activity_data
    RETURNING id, year
  `;

  return result[0];
}

export async function getDeveloperStats(
  username: string,
  year: number
) {
  const db = getDB();

  const result = await db.sql`
    SELECT
      p.id AS developer_id,
      p.github_username,
      p.display_name,
      p.avatar_url,
      p.bio,
      s.year,
      s.total_commits,
      s.total_repositories,
      s.total_pull_requests,
      s.total_issues,
      s.total_stars,
      s.top_language,
      s.activity_data
    FROM developer_profiles p
    INNER JOIN developer_stats s
      ON p.id = s.developer_id
    WHERE LOWER(p.github_username) = LOWER(${username})
      AND s.year = ${year}
    LIMIT 1
  `;

  return result[0] ?? null;
}
