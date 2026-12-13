
"use client";

import { motion } from "framer-motion";
import {
  Rocket,
  Target,
  Compass,
  Zap,
  ArrowUpRight,
} from "lucide-react";

interface RoadmapProps {
  year: number;
  headline: string;
  recommendations: {
    title: string;
    description: string;
  }[];
}

const icons = [Target, Compass, Zap, Rocket];

const colors = [
  "#a78bfa",
  "#38bdf8",
  "#34d399",
  "#fbbf24",
];

export default function RoadmapVisual({
  year,
  headline,
  recommendations,
}: RoadmapProps) {
  return (
    <div className="mx-auto w-full max-w-4xl">

      <div className="relative mb-10 flex flex-col items-center">

        <motion.div
          animate={{
            y: [-8, 8, -8],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative mb-5 flex h-28 w-28 items-center justify-center"
        >
          <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-2xl" />

          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 rounded-full border border-dashed border-violet-400/40"
          />

          <Rocket
            size={52}
            className="relative text-violet-200"
          />
        </motion.div>

        <p className="text-xs tracking-[0.4em] text-violet-400">
          YOUR NEXT FRONTIER
        </p>

        <motion.h2
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="mt-3 bg-linear-to-r from-violet-200 via-purple-400 to-cyan-300 bg-clip-text text-7xl font-black text-transparent md:text-9xl"
        >
          {year}
        </motion.h2>

        <p className="mt-4 max-w-xl text-lg text-slate-300">
          {headline}
        </p>

      </div>

      <div className="relative space-y-5">

        <div className="absolute bottom-8 left-6 top-8 w-px bg-linear-to-b from-violet-500 via-cyan-500 to-emerald-500 opacity-40" />

        {recommendations.map((item, index) => {
          const Icon = icons[index % icons.length];
          const color = colors[index % colors.length];

          return (
            <motion.div
              key={`${item.title}-${index}`}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.7,
                delay: index * 0.25,
              }}
              className="relative flex items-start gap-4 text-left"
            >
              <div
                className="z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border bg-[#0c0b18]"
                style={{
                  borderColor: `${color}60`,
                  boxShadow: `0 0 20px ${color}30`,
                }}
              >
                <Icon size={21} color={color} />
              </div>

              <div className="flex-1 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md">

                <div className="mb-3 flex items-center justify-between">
                  <p
                    className="text-xs tracking-widest"
                    style={{ color }}
                  >
                    MISSION {String(index + 1).padStart(2, "0")}
                  </p>

                  <ArrowUpRight
                    size={18}
                    color={color}
                  />
                </div>

                <h3 className="text-xl font-bold text-white">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>

              </div>
            </motion.div>
          );
        })}

      </div>

      <p className="mt-8 text-xs text-slate-500">
        AI-generated recommendations inspired by
        your recorded GitHub activity.
      </p>

    </div>
  );
}
