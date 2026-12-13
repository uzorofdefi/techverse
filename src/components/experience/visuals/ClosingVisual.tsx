
"use client";

import { motion } from "framer-motion";
import { Sparkles, Quote } from "lucide-react";

interface ClosingProps {
  username: string;
  year: number;
  personality: string;
  quote: string;
}

export default function ClosingVisual({
  username,
  year,
  personality,
  quote,
}: ClosingProps) {
  return (
    <div className="relative mx-auto w-full max-w-3xl">

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
        className="absolute inset-0 rounded-full bg-violet-600/10 blur-3xl"
      />

      <motion.div
        initial={{
          opacity: 0,
          y: 40,
          scale: 0.95,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={{
          duration: 1.5,
        }}
        className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-[#0b0918]/90 p-8 text-center backdrop-blur-xl md:p-12"
      >

        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-violet-400 to-transparent" />

        <motion.div
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
        >
          <Sparkles
            size={40}
            className="mx-auto text-violet-300"
          />
        </motion.div>

        <p className="mt-6 text-xs tracking-[0.4em] text-violet-400">
          TECHVERSE {year}
        </p>

        <h2 className="mt-4 text-4xl font-black text-white md:text-6xl">
          {personality}
        </h2>

        <p className="mt-3 text-sm text-slate-400">
          @{username}
        </p>

        <div className="mx-auto my-8 h-px max-w-xs bg-linear-to-r from-transparent via-violet-500/50 to-transparent" />

        <Quote
          size={24}
          className="mx-auto mb-4 text-violet-400"
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 2,
            delay: 0.7,
          }}
          className="text-xl font-medium leading-relaxed text-violet-100 md:text-2xl"
        >
          {quote}
        </motion.p>

        <p className="mt-10 text-xs tracking-[0.3em] text-slate-500">
          YOUR UNIVERSE IS STILL EXPANDING
        </p>

      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="mt-8 text-sm tracking-widest text-violet-300"
      >
        THE END IS ONLY THE BEGINNING.
      </motion.p>

    </div>
  );
}
