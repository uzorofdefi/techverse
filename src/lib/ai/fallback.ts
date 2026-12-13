import "server-only";
import { StorySchema, type DeveloperStory } from "./schema";

export function generateFallbackStory(
  developerData: unknown,
  year: number
): DeveloperStory {
  const data = (developerData ?? {}) as Record<string, any>;
  const activity = data.activity_data ?? {};

  const username = String(data.github_username ?? "Developer");
  const commits = Number(data.total_commits ?? 0);
  const repositories = Number(data.total_repositories ?? 0);
  const pullRequests = Number(data.total_pull_requests ?? 0);
  const issues = Number(data.total_issues ?? 0);
  const activeDays = Number(activity.activeDays ?? 0);
  const streak = Number(activity.longestStreak ?? 0);
  const language = String(data.top_language ?? "Not recorded");

  const projects = Array.isArray(activity.repositories)
    ? [...activity.repositories]
        .sort(
          (a, b) =>
            b.contributions.totalCount -
            a.contributions.totalCount
        )
        .slice(0, 3)
    : [];

  const topProject =
    projects[0]?.repository?.nameWithOwner ?? null;

  let personality = "The Emerging Explorer";
  let description =
    "A developer discovering new possibilities through code.";

  let strengths = ["Exploration", "Learning"];

  if (pullRequests >= 10) {
    personality = "The Collaborative Architect";
    description =
      "A builder whose recorded activity reflects collaboration.";
    strengths = ["Collaboration", "Contribution"];
  } else if (streak >= 30) {
    personality = "The Relentless Builder";
    description =
      "A developer with a strong recorded contribution streak.";
    strengths = ["Consistency", "Persistence"];
  } else if (commits >= 500) {
    personality = "The Cosmic Engineer";
    description =
      "A developer with substantial recorded commit activity.";
    strengths = ["Iteration", "Execution"];
  } else if (repositories >= 5) {
    personality = "The Universe Explorer";
    description =
      "A builder exploring multiple repositories and ideas.";
    strengths = ["Versatility", "Exploration"];
  } else if (commits >= 50) {
    personality = "The Focused Creator";
    description =
      "A developer steadily building through recorded commits.";
    strengths = ["Focus", "Development"];
  }

  const short = (text: string) =>
    text.length > 190
      ? text.slice(0, 187) + "..."
      : text;

  const roadmap = [
    {
      title: streak < 7
        ? "Build a consistent routine"
        : "Maintain your momentum",
      description:
        `Build on your recorded ${streak}-day contribution streak.`,
    },
    {
      title: pullRequests < 5
        ? "Explore open source"
        : "Expand collaboration",
      description:
        "Contribute to public projects and collaborate with other developers.",
    },
    {
      title: language === "Not recorded"
        ? "Explore a programming language"
        : `Deepen your ${language} knowledge`,
      description:
        "Build a meaningful project that challenges your current skills.",
    },
  ];

  const closing =
    `Your ${year} journey is one chapter of a much larger story. Keep building, ${username}.`;

  return StorySchema.parse({
    title: `${username}'s Developer Universe`,
    subtitle: `Your ${year} journey through code`,

    developerPersonality: {
      name: personality,
      description,
      strengths,
    },

    openingNarration:
      `Welcome, ${username}. Your recorded GitHub activity reveals your developer universe.`,

    yearSummary:
      `In ${year}, your public GitHub activity recorded ${commits} commits, ${repositories} repository contributions and ${activeDays} active days.`,

    achievements: [
      {
        title: "Recorded Commits",
        description: `${commits} commits recorded.`,
      },
      {
        title: "Contribution Streak",
        description: `${streak} consecutive contribution days.`,
      },
      {
        title: "Repository Contributions",
        description: `${repositories} repository contributions recorded.`,
      },
    ],

    projectHighlights: projects.map((item) => ({
      name: String(item.repository.nameWithOwner),
      description:
        `${item.contributions.totalCount} recorded commits.`,
      significance:
        "Among your repositories with recorded commit activity.",
    })),

    scenes: [
      {
        id: "s1",
        title: "Universe Detected",
        subtitle: `${username} / ${year}`,
        narration: short(
          `Welcome, ${username}. Your ${year} developer universe awaits.`
        ),
        visualType: "portal",
        visualTheme: "cosmic",
      },
      {
        id: "s2",
        title: "Your Developer Identity",
        subtitle: personality,
        narration: short(description),
        visualType: "identity",
        visualTheme: "nebula",
      },
      {
        id: "s3",
        title: "Your Year in Numbers",
        subtitle: "Every contribution tells a story",
        narration: short(
          `Your GitHub activity recorded ${commits} commits, ${repositories} repository contributions, ${pullRequests} pull requests and ${issues} issues.`
        ),
        visualType: "statistics",
        visualTheme: "neon",
      },
      {
        id: "s4",
        title: "Your Project Universe",
        subtitle: "Explore your repositories",
        narration: short(
          topProject
            ? `Your repository with the most recorded commits was ${topProject}. Explore the projects in your universe.`
            : "No repository commit activity was recorded in the available data."
        ),
        visualType: "repositories",
        visualTheme: "galaxy",
      },
      {
        id: "s5",
        title: "Your Coding Rhythm",
        subtitle: "Discover your contribution patterns",
        narration: short(
          `You recorded ${activeDays} active days, with a longest contribution streak of ${streak} days.`
        ),
        visualType: "activity",
        visualTheme: "matrix",
      },
      {
        id: "s6",
        title: "Your Language Constellation",
        subtitle: "The languages behind your projects",
        narration: short(
          language === "Not recorded"
            ? "There was insufficient repository data to identify your dominant programming language."
            : `${language} was the leading primary language in your recorded repository commit activity.`
        ),
        visualType: "languages",
        visualTheme: "nebula",
      },
      {
        id: "s7",
        title: `Your ${year + 1} Roadmap`,
        subtitle: "The next chapter",
        narration: short(
          `Your next mission is to ${roadmap[0].title.toLowerCase()}, explore collaboration and develop your skills.`
        ),
        visualType: "roadmap",
        visualTheme: "sunrise",
      },
      {
        id: "s8",
        title: "Your Universe Continues",
        subtitle: "Your code. Your cosmos.",
        narration: short(closing),
        visualType: "closing",
        visualTheme: "cosmic",
      },
    ],

    roadmap: {
      year: year + 1,
      headline: "Your Next Developer Mission",
      recommendations: roadmap,
    },

    closingNarration: closing,

    shareQuote:
      `${commits} commits. ${activeDays} active days. My developer universe continues.`,
  });
}