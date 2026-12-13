
"use client";

import { motion } from "framer-motion";
import { Code2 } from "lucide-react";
import type { Repository } from "@/components/universe/RepositoryUniverse";

export default function LanguageVisual({
  repositories,
}: {
  repositories: Repository[];
}) {
  const languageMap = new Map<
    string,
    { name: string; color: string; commits: number }
  >();

  repositories.forEach((item) => {
    const language = item.repository.primaryLanguage;

    const name = language?.name || "Unknown";
    const color = language?.color || "#8b5cf6";

    const existing = languageMap.get(name);

    languageMap.set(name, {
      name,
      color,
      commits:
        (existing?.commits || 0) +
        item.contributions.totalCount,
    });
  });

  const languages = Array.from(
    languageMap.values()
  ).sort((a, b) => b.commits - a.commits);

  const total = languages.reduce(
    (sum, language) => sum + language.commits,
    0
  );

  if (!total) {
    return (
      <p className="py-10 text-slate-400">
        No language activity was recorded.
      </p>
    );
  }

  const dominant = languages[0];
  const visible = languages.slice(0, 7);

  return (
    <div className="mx-auto w-full max-w-4xl">

      <div className="relative flex min-h-72 flex-wrap items-center justify-center gap-8 overflow-hidden rounded-3xl border border-white/10 bg-black/20 p-8">

        {visible.map((language, index) => {
          const percentage =
            (language.commits / total) * 100;

          const size = 38 + Math.sqrt(percentage) * 9;

          return (
            <motion.div
              key={language.name}
              initial={{
                opacity: 0,
                scale: 0,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              transition={{
                duration: 0.8,
                delay: index * 0.2,
              }}
              className="flex flex-col items-center"
            >
              <motion.div
                animate={{
                  y: [-6, 6, -6],
                }}
                transition={{
                  duration: 4 + index,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative flex items-center justify-center rounded-full"
                style={{
                  width: size,
                  height: size,
                  background: `radial-gradient(circle at 30% 25%, white, ${language.color} 40%, #090913 100%)`,
                  boxShadow: `0 0 40px ${language.color}80, 0 0 80px ${language.color}30`,
                }}
              >
                <Code2
                  size={size * 0.3}
                  className="text-white/80"
                />
              </motion.div>

              <p className="mt-5 text-sm font-semibold">
                {language.name}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {percentage.toFixed(1)}%
              </p>
            </motion.div>
          );
        })}

      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">

        <p className="mb-6 text-left text-xs tracking-widest text-violet-300">
          LANGUAGE DISTRIBUTION
        </p>

        <div className="space-y-5">
          {languages.map((language, index) => {
            const percentage =
              (language.commits / total) * 100;

            return (
              <div key={language.name}>
                <div className="mb-2 flex items-center justify-between text-sm">

                  <span className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: language.color,
                      }}
                    />

                    {language.name}
                  </span>

                  <span className="text-slate-400">
                    {percentage.toFixed(1)}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${percentage}%`,
                    }}
                    transition={{
                      duration: 1.3,
                      delay: index * 0.15,
                    }}
                    className="h-full rounded-full"
                    style={{
                      backgroundColor: language.color,
                      boxShadow: `0 0 15px ${language.color}`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-5 rounded-xl border border-violet-400/10 bg-violet-500/5 p-4"
      >
        <p className="text-xs tracking-widest text-violet-400">
          DOMINANT LANGUAGE
        </p>

        <p className="mt-2 text-2xl font-bold">
          {dominant.name}
        </p>
      </motion.div>

      <p className="mt-4 text-xs text-slate-500">
        Estimated from repository primary languages
        and recorded commit contributions, not actual
        lines of code written.
      </p>

    </div>
  );
}
