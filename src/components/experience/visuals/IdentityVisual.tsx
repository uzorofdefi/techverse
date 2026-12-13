
"use client";

import { motion } from "framer-motion";
import { Fingerprint, Sparkles } from "lucide-react";

interface IdentityProps {
  name: string;
  description: string;
  strengths: string[];
}

export default function IdentityVisual({
  name,
  description,
  strengths,
}: IdentityProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center">

      <div className="relative mb-8 flex h-40 w-40 items-center justify-center">

        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 rounded-full border border-dashed border-violet-400/60"
        />

        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-3 rounded-full border border-dashed border-indigo-400/40"
        />

        <motion.div
          animate={{
            scale: [1, 1.12, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
          className="absolute inset-6 rounded-full bg-violet-600/20 blur-xl"
        />

        <Fingerprint
          size={65}
          className="relative text-violet-300"
        />

      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-3 text-xs tracking-[0.4em] text-violet-400"
      >
        YOUR DEVELOPER ARCHETYPE
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="bg-linear-to-r from-violet-200 via-purple-400 to-indigo-400 bg-clip-text text-4xl font-bold text-transparent md:text-6xl"
      >
        {name}
      </motion.h2>

      <p className="mt-5 max-w-xl leading-relaxed text-slate-300">
        {description}
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {strengths.map((strength, index) => (
          <motion.span
            key={`${strength}-${index}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.2 }}
            className="flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-200"
          >
            <Sparkles size={13} />
            {strength}
          </motion.span>
        ))}
      </div>

      <p className="mt-5 text-xs text-slate-500">
        A creative interpretation of your GitHub activity.
      </p>

    </div>
  );
}
