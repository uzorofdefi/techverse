import { checkRateLimit } from "./rate-limit";
import "server-only";
import { getDB } from "./client";
import {
  generateVoice,
  VOICE_MODEL,
  type NarratorVoice,
} from "@/lib/ai/voice";

export async function getOrGenerateNarration(
  storyId: string,
  sceneId: string,
  narration: string,
  voice: NarratorVoice = "daniel"
) {
  const db = getDB();

  const cached = await db.sql`
    SELECT encode(audio_data, 'base64') AS audio_base64
    FROM developer_narrations
    WHERE story_id = ${storyId}
      AND scene_id = ${sceneId}
      AND voice = ${voice}
      AND model = ${VOICE_MODEL}
      AND narration_text = ${narration}
    LIMIT 1
  `;

  if (cached.length > 0) {
    return {
      audio: Buffer.from(
        String(cached[0].audio_base64),
        "base64"
      ),
      cached: true,
    };
  }
const minuteAllowed = await checkRateLimit(
  "voice-generation-minute",
  "global",
  8,
  60
);

const dailyAllowed = minuteAllowed
  ? await checkRateLimit(
      "voice-generation-daily",
      "global",
      80,
      86400
    )
  : false;

if (!minuteAllowed || !dailyAllowed) {
  console.warn(
    "[TechVerse] Global voice budget reached. Activating fallback narration."
  );

  throw new Error("Voice generation budget reached.");
}
  const generated = await generateVoice(narration, voice);
  const audio = Buffer.from(generated);

  await db.sql`
    INSERT INTO developer_narrations (
      story_id,
      scene_id,
      voice,
      model,
      narration_text,
      audio_data
    )
    VALUES (
      ${storyId},
      ${sceneId},
      ${voice},
      ${VOICE_MODEL},
      ${narration},
      decode(${audio.toString("base64")}, 'base64')
    )
    ON CONFLICT (story_id, scene_id, voice, model)
    DO UPDATE SET
      narration_text = EXCLUDED.narration_text,
      audio_data = EXCLUDED.audio_data
  `;

  return {
    audio,
    cached: false,
  };
}
