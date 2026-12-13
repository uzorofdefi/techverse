
import { NextResponse } from "next/server";
import { getAIClient, AI_MODEL } from "@/lib/ai/client";

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available" },
      { status: 404 }
    );
  }

  try {
    const client = getAIClient();

    const response = await client.messages.create({
      model: AI_MODEL,
      max_tokens: 200,
      messages: [
        {
          role: "user",
          content:
            "Write a short cinematic opening narration for TechVerse, a personalized developer year-in-review experience."
        }
      ]
    });

    const message = response.content
      .map(block =>
        block.type === "text" ? block.text : ""
      )
      .join("");

    return NextResponse.json({
      success: true,
      model: AI_MODEL,
      message
    });
  } catch (error) {
    console.error("AI Gateway test failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "AI Gateway request failed."
      },
      { status: 500 }
    );
  }
}
