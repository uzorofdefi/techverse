
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateVoice, VOICES } from "@/lib/ai/voice";



const VoiceSchema = z.object({
  text: z.string().trim().min(1).max(200),
  voice: z.enum(VOICES).default("daniel"),
});

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available." },
      { status: 404 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = VoiceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid narration or voice." },
        { status: 400 }
      );
    }

    const audio = await generateVoice(
      parsed.data.text,
      parsed.data.voice
    );

    return new Response(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Disposition": 'inline; filename="narration.wav"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Voice generation failed:", error);

    return NextResponse.json(
      { error: "Voice generation failed." },
      { status: 500 }
    );
  }
}
