
import { NextResponse } from "next/server";
import {
  getGroqClient,
  GROQ_MODEL,
} from "@/lib/ai/groq";

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available" },
      { status: 404 }
    );
  }

  try {
    const client = getGroqClient();

    const response = await client.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.7,
      max_completion_tokens: 2048,
      messages: [
        {
          role: "system",
          content:
            "You are the cinematic storytelling engine for TechVerse."
        },
        {
          role: "user",
          content:
            "Write a powerful cinematic opening narration for a developer who made 23 commits, contributed to 6 repositories, and built innovative projects in 2026. Keep it under 70 words. Do not invent achievements."
        }
      ]
    });

    return NextResponse.json({
      success: true,
      provider: "Groq",
      model: GROQ_MODEL,
      message: response.choices[0]?.message.content
    });

  } catch (error) {
    console.error("Groq test failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Groq request failed."
      },
      { status: 500 }
    );
  }
}
