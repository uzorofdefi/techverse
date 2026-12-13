
"use client";

import { motion } from "framer-motion";

export default function PortalVisual({
  username,
  year,
}: {
  username: string;
  year: number;
}) {
  return (
    <div className="relative mx-auto flex h-72 w-full max-w-lg items-center justify-center overflow-hidden md:h-96">

      <motion.div
        animate={{
          scale: [0.9, 1.2, 0.9],
          opacity: [0.3, 0.7, 0.3],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
        }}
        className="absolute h-64 w-64 rounded-full bg-violet-600/30 blur-3xl"
      />

      {Array.from({ length: 7 }, (_, index) => (
        <motion.div
          key={index}
          initial={{
            scale: 0,
            opacity: 0,
          }}
          animate={{
            scale: [0.7, 1.1, 0.7],
            opacity: [0.2, 0.8, 0.2],
            rotate: index % 2 === 0 ? 360 : -360,
          }}
          transition={{
            scale: {
              duration: 5,
              repeat: Infinity,
              delay: index * 0.2,
            },
            opacity: {
              duration: 5,
              repeat: Infinity,
            },
            rotate: {
              duration: 12 + index * 4,
              repeat: Infinity,
              ease: "linear",
            },
          }}
          className="absolute rounded-full border border-violet-400/40"
          style={{
            width: 90 + index * 35,
            height: 90 + index * 35,
            borderStyle:
              index % 2 === 0 ? "dashed" : "solid",
            boxShadow: "0 0 20px #8b5cf620",
          }}
        />
      ))}

      {Array.from({ length: 32 }, (_, index) => (
        <motion.div
          key={`particle-${index}`}
          initial={{ opacity: 0 }}
          animate={{
            x: [
              Math.cos(index * 2.4) * 150,
              Math.cos(index * 2.4) * 15,
            ],
            y: [
              Math.sin(index * 2.4) * 150,
              Math.sin(index * 2.4) * 15,
            ],
            opacity: [0, 1, 0],
            scale: [1, 0.2],
          }}
          transition={{
            duration: 2 + (index % 4),
            repeat: Infinity,
            delay: index * 0.1,
            ease: "linear",
          }}
          className="absolute h-1 w-1 rounded-full bg-violet-200"
        />
      ))}

      <motion.div
        initial={{
          opacity: 0,
          scale: 0.5,
        }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
        transition={{
          duration: 2,
        }}
        className="relative z-10 text-center"
      >
        <p className="text-[10px] tracking-[0.4em] text-violet-300">
          UNIVERSE DETECTED
        </p>

        <h2 className="mt-3 text-3xl font-black text-white md:text-5xl">
          {year}
        </h2>

        <p className="mt-2 text-sm text-violet-200">
          @{username}
        </p>
      </motion.div>

    </div>
  );
}
