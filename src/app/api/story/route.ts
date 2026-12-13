import { checkRateLimit } from "@/lib/database/rate-limit";
import { getVisitorIdentifier } from "@/lib/database/visitor";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getDeveloperStats } from "@/lib/database/stats";
import { generateDeveloperStory } from "@/lib/ai/generate";
import { StorySchema } from "@/lib/ai/schema";

import {
  saveDeveloperStory,
  getCachedDeveloperStory,
} from "@/lib/database/stories";

const RequestSchema = z.object({
  username: z.string().trim().regex(/^[a-zA-Z0-9-]{1,39}$/),
  year: z.number().int().min(2008).max(
    new Date().getUTCFullYear()
  ),
});

export async function POST(request: NextRequest) {
  
const allowed = await checkRateLimit(
  "story",
  getVisitorIdentifier(request),
  5,
  60
);

if (!allowed) {
  return NextResponse.json(
    { error: "Too many requests. Please try again shortly." },
    {
      status: 429,
      headers: { "Retry-After": "60" },
    }
  );
}
  try {
    const body = await request.json().catch(() => null);
    const parsed = RequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid username or year." },
        { status: 400 }
      );
    }

    const { username, year } = parsed.data;

    const developer = await getDeveloperStats(
      username,
      year
    );

    if (!developer) {
      return NextResponse.json(
        {
          error: "Developer statistics not found.",
          message: "Fetch GitHub activity first.",
        },
        { status: 404 }
      );
    }

    const activityData = developer.activity_data as Record<
      string,
      unknown
    >;

    const { githubSnapshot, ...analytics } = activityData;

    if (!githubSnapshot) {
      return NextResponse.json(
        {
          error: "GitHub snapshot missing.",
          message: "Fetch GitHub activity again.",
        },
        { status: 409 }
      );
    }

    const developerId = String(developer.developer_id);

    // Check for an existing personalized report.
    const cachedStory = await getCachedDeveloperStory(
      developerId,
      year,
      githubSnapshot
    );

    if (cachedStory) {
      const validatedStory = StorySchema.safeParse(
        cachedStory.story_data
      );

      if (validatedStory.success) {
        console.log(
          `[TechVerse] Cache HIT: ${username} / ${year}`
        );

        return NextResponse.json({
          success: true,
          username,
          year,
          story: validatedStory.data,
          database: {
            saved: true,
            cached: true,
            storyId: cachedStory.id,
            shareId: cachedStory.share_id,
          },
        });
      }
    }

    console.log(
      `[TechVerse] Cache MISS: ${username} / ${year}`
    );

    const story = await generateDeveloperStory(
      {
        ...developer,
        activity_data: analytics,
      },
      year
    );

    const savedStory = await saveDeveloperStory(
      developerId,
      year,
      story,
      githubSnapshot
    );

    return NextResponse.json({
      success: true,
      username,
      year,
      story,
      database: {
        saved: true,
        cached: false,
        storyId: savedStory.id,
        shareId: savedStory.share_id,
      },
    });

  } catch (error) {
    console.error("Story generation failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to generate developer story.",
      },
      { status: 500 }
    );
  }
}