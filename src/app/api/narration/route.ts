import { checkRateLimit } from "@/lib/database/rate-limit";
import { getVisitorIdentifier } from "@/lib/database/visitor";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getDeveloperStory } from "@/lib/database/stories";
import { getOrGenerateNarration } from "@/lib/database/narrations";
import { VOICES } from "@/lib/ai/voice";

const RequestSchema = z.object({
  storyId: z.string().uuid(),
  sceneId: z.string().min(1).max(50),
  voice: z.enum(VOICES).default("daniel"),
});

const SceneSchema = z.object({
  scenes: z.array(
    z.object({
      id: z.string(),
      narration: z.string(),
    })
  ),
});

export async function POST(request: NextRequest) {
  
const allowed = await checkRateLimit(
  "narration",
  getVisitorIdentifier(request),
  30,
  60
);

if (!allowed) {
  return NextResponse.json(
    { error: "Too many narration requests. Please try again shortly." },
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
        { error: "Invalid narration request." },
        { status: 400 }
      );
    }

    const { storyId, sceneId, voice } = parsed.data;

    const record = await getDeveloperStory(storyId);

    if (!record) {
      return NextResponse.json(
        { error: "Story not found." },
        { status: 404 }
      );
    }

    const story = SceneSchema.parse(record.story_data);

    const scene = story.scenes.find(
      (item) => item.id === sceneId
    );

    if (!scene) {
      return NextResponse.json(
        { error: "Scene not found." },
        { status: 404 }
      );
    }

    if (scene.narration.trim().length > 200) {
      return NextResponse.json(
        { error: "Narration exceeds the voice model limit." },
        { status: 422 }
      );
    }

    const result = await getOrGenerateNarration(
      storyId,
      sceneId,
      scene.narration,
      voice
    );

    return new Response(Uint8Array.from(result.audio), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "no-store",
        "X-Audio-Cache": result.cached ? "HIT" : "MISS",
      },
    });

  } catch (error) {
    console.error("Narration failed:", error);

    return NextResponse.json(
      { error: "Unable to generate narration." },
      { status: 500 }
    );
  }
}
