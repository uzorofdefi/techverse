import "server-only";
import { z } from "zod";
import { getGroqClient, GROQ_MODEL } from "./groq";
import { StorySchema, type DeveloperStory } from "./schema";
import { generateFallbackStory } from "./fallback";
import {
  STORY_SYSTEM_PROMPT,
  buildStoryPrompt,
} from "./prompts";

function compactDeveloperData(developerData: unknown) {
  const data = (developerData ?? {}) as Record<string, any>;
  const activity = data.activity_data ?? {};

  return {
    github_username: data.github_username,
    year: data.year,
    total_commits: data.total_commits,
    total_repositories: data.total_repositories,
    total_pull_requests: data.total_pull_requests,
    total_issues: data.total_issues,
    total_stars: data.total_stars,
    top_language: data.top_language,

    activity_data: {
      totalContributions: activity.totalContributions,
      activeDays: activity.activeDays,
      longestStreak: activity.longestStreak,
      mostActiveMonth: activity.mostActiveMonth,
      firstContribution: activity.firstContribution,
      latestContribution: activity.latestContribution,
      monthlyActivity: activity.monthlyActivity,
      pullRequestReviews: activity.pullRequestReviews,
      coverage: activity.coverage,

      repositories: Array.isArray(activity.repositories)
        ? [...activity.repositories]
            .sort(
              (a, b) =>
                b.contributions.totalCount -
                a.contributions.totalCount
            )
            .slice(0, 8)
            .map((item) => ({
              name: item.repository.nameWithOwner,
              language: item.repository.primaryLanguage?.name,
              commits: item.contributions.totalCount,
              currentStars: item.repository.stargazerCount,
            }))
        : [],
    },
  };
}

export async function generateDeveloperStory(
  developerData: unknown,
  year: number
): Promise<DeveloperStory> {

  try {
    const client = getGroqClient();
    const jsonSchema = z.toJSONSchema(StorySchema);

    const compactData = compactDeveloperData(developerData);

    const response = await client.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.4,
      max_completion_tokens: 3072,
      reasoning_effort: "low",

      response_format: {
        type: "json_object",
      },

      messages: [
        {
          role: "system",
          content: STORY_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: buildStoryPrompt(
            compactData,
            year,
            jsonSchema
          ),
        },
      ],
    }, {
      timeout: 15000,
      maxRetries: 0,
    });

    const content = response.choices[0]?.message.content;

    if (!content) {
      throw new Error("AI returned an empty story.");
    }

    const parsed = JSON.parse(content);

    const story = StorySchema.parse(parsed);

    const expectedVisuals = [
      "portal",
      "identity",
      "statistics",
      "repositories",
      "activity",
      "languages",
      "roadmap",
      "closing",
    ];

    const validOrder = story.scenes.every(
      (scene, index) =>
        scene.visualType === expectedVisuals[index]
    );

    if (!validOrder) {
      throw new Error("Invalid cinematic scene sequence.");
    }

    if (story.roadmap.year !== year + 1) {
      throw new Error("Incorrect roadmap year.");
    }

    console.log("[TechVerse] AI story generated successfully.");

    return story;

  } catch (error) {
    console.warn(
      "[TechVerse] AI unavailable. Activating personalized fallback.",
      error instanceof Error ? error.message : "Unknown error"
    );

    return generateFallbackStory(developerData, year);
  }
}