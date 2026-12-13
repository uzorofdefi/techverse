
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  GitCommit,
  GitFork,
  GitPullRequest,
  CircleDot,
} from "lucide-react";

interface StatsProps {
  commits: number;
  repositories: number;
  pullRequests: number;
  issues: number;
}

function AnimatedNumber({ value }: { value: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let frame: number;
    const start = performance.now();
    const duration = 1800;

    function animate(now: number) {
      const progress = Math.min(
        (now - start) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      setCount(Math.round(value * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span>{count.toLocaleString()}</span>;
}

export default function StatsVisual({
  commits,
  repositories,
  pullRequests,
  issues,
}: StatsProps) {
  const stats = [
    {
      label: "Commits",
      value: commits,
      icon: GitCommit,
      color: "#a78bfa",
    },
    {
      label: "Repositories contributed to",
      value: repositories,
      icon: GitFork,
      color: "#38bdf8",
    },
    {
      label: "Pull requests",
      value: pullRequests,
      icon: GitPullRequest,
      color: "#34d399",
    },
    {
      label: "Issues",
      value: issues,
      icon: CircleDot,
      color: "#fbbf24",
    },
  ];

  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 40, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.7,
            delay: index * 0.2,
          }}
          style={{
            boxShadow: `0 0 40px ${stat.color}15`,
          }}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div
            className="absolute inset-x-0 top-0 h-px"
            style={{ background: stat.color }}
          />

          <stat.icon
            size={28}
            color={stat.color}
            className="mx-auto mb-5"
          />

          <div
            className="text-4xl font-bold tabular-nums md:text-5xl"
            style={{ color: stat.color }}
          >
            <AnimatedNumber value={stat.value} />
          </div>

          <p className="mt-3 text-xs tracking-wider text-slate-400">
            {stat.label}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
