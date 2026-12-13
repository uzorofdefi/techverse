
import { z } from "zod";

export const StorySchema = z.object({
  title: z.string(),

  subtitle: z.string(),

  developerPersonality: z.object({
    name: z.string(),
    description: z.string(),
    strengths: z.array(z.string()),
  }),

  openingNarration: z.string(),

  yearSummary: z.string(),

  achievements: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
    })
  ),

  projectHighlights: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      significance: z.string(),
    })
  ),

  scenes: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      subtitle: z.string(),
      narration: z.string(),
      visualType: z.enum([
  "portal",
  "identity",
  "statistics",
  "repositories",
  "activity",
  "languages",
  "roadmap",
  "closing",
]),
      visualTheme: z.enum([
        "cosmic",
        "neon",
        "galaxy",
        "matrix",
        "nebula",
        "sunrise",
      ]),
    })
  ).length(8),

  roadmap: z.object({
    year: z.number().int(),
    headline: z.string(),
    recommendations: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
      })
    ),
  }),

  closingNarration: z.string(),

  shareQuote: z.string(),
});

export type DeveloperStory = z.infer<typeof StorySchema>;
