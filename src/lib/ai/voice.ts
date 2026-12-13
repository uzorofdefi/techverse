
import "server-only";
import { getGroqClient } from "./groq";

export const VOICE_MODEL = "canopylabs/orpheus-v1-english";

export const VOICES = [
  "daniel",
  "troy",
  "austin",
  "hannah",
  "autumn",
  "diana",
] as const;

export type NarratorVoice = (typeof VOICES)[number];

export async function generateVoice(
  text: string,
  voice: NarratorVoice = "daniel"
): Promise<ArrayBuffer> {
  const input = text.trim();

  if (!input || input.length > 200) {
    throw new Error(
      "Narration must contain between 1 and 200 characters."
    );
  }

  const client = getGroqClient();

  const response = await client.audio.speech.create({
    model: VOICE_MODEL,
    voice,
    input,
    response_format: "wav",
  });

  return response.arrayBuffer();
}
