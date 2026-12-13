
import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export const AI_MODEL = "claude-haiku-4-5";

export function getAIClient() {
  if (
    !process.env.ANTHROPIC_API_KEY ||
    !process.env.ANTHROPIC_BASE_URL
  ) {
    throw new Error("Netlify AI Gateway is unavailable.");
  }

  return new Anthropic();
}
