import { z } from "zod";
import {
  publishExperience,
  getPublicExperience,
} from "@/lib/database/sharing";

const PublishSchema = z.object({
  storyId: z.string().uuid(),
  shareId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const input = PublishSchema.safeParse(
      await request.json()
    );

    if (!input.success) {
      return Response.json(
        { error: "Invalid sharing credentials." },
        { status: 400 }
      );
    }

    const result = await publishExperience(
      input.data.storyId,
      input.data.shareId
    );

    if (!result) {
      return Response.json(
        { error: "Experience cannot be published. Generate a fresh experience first." },
{ status: 409 }
      );
    }

    return Response.json({
      success: true,
      shareId: result.share_id,
      path: `/share/${result.share_id}`,
    });
  } catch (error) {
    console.error("Publishing failed:", error);

    return Response.json(
      { error: "Unable to publish experience." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);

    const shareId = z.string().uuid().safeParse(
      url.searchParams.get("id")
    );

    if (!shareId.success) {
      return Response.json(
        { error: "Invalid sharing link." },
        { status: 400 }
      );
    }

    const result = await getPublicExperience(
      shareId.data
    );

    if (!result) {
      return Response.json(
        { error: "Experience not found or private." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      github: result.github_snapshot,
      experience: {
        username: result.github_username,
        year: result.year,
        story: result.story_data,
        database: {
          storyId: result.story_id,
          shareId: result.share_id,
        },
      },
    });
  } catch (error) {
    console.error("Sharing failed:", error);

    return Response.json(
      { error: "Unable to load experience." },
      { status: 500 }
    );
  }
}