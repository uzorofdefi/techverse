
"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  GitFork,
  ArrowRight,
  Sparkles,
  Globe,
  AudioLines,
  LoaderCircle,
} from "lucide-react";
import dynamic from "next/dynamic";
import Starfield from "@/components/universe/Starfield";

const Planet = dynamic(
  () => import("@/components/universe/Planet"),
  { ssr: false }
);

export default function LandingPage() {
    const router = useRouter();
  const [username, setUsername] = useState("");
  const [year, setYear] = useState(2026);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  
async function handleSubmit(e: FormEvent) {
  e.preventDefault();

  const login = username.trim();

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(login)) {
    setError("Enter a valid GitHub username.");
    return;
  }

  setLoading(true);
  setError("");

  try {
    setStatus("Discovering your digital footprint...");

    const githubResponse = await fetch(
      `/api/github?username=${encodeURIComponent(login)}&year=${year}`
    );

    const githubData = await githubResponse.json();

    if (!githubResponse.ok || !githubData.success) {
      throw new Error(
        githubData.error || "Unable to find GitHub activity."
      );
    }

    setStatus("Mapping your developer universe...");

    const storyResponse = await fetch("/api/story", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: login,
        year,
      }),
    });

    const storyData = await storyResponse.json();

    if (!storyResponse.ok || !storyData.success) {
      throw new Error(
        storyData.error || "Unable to generate your story."
      );
    }

    sessionStorage.setItem(
      "techverse-experience",
      JSON.stringify({
        github: githubData,
        experience: storyData,
      })
    );

    setStatus("Your universe is ready.");

    router.push("/experience");
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Something went wrong."
    );

    setStatus("");
  } finally {
    setLoading(false);
  }
}


  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050611] text-white">
      <Starfield />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#24134b55,transparent_65%)]" />

      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <Globe className="h-7 w-7 text-violet-400" />

          <span className="text-xl font-bold tracking-widest">
            TECHVERSE
          </span>
        </div>

        <span className="rounded-full border border-white/10 px-4 py-2 text-xs tracking-widest text-white/60">
          2026 EDITION
        </span>
      </nav>

      <section className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 pb-20 text-center">

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5 }}
          className="w-full max-w-2xl"
        >
          <Planet />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
        >
          <div className="mb-5 flex items-center justify-center gap-2 text-xs tracking-[0.3em] text-violet-300">
            <Sparkles size={14} />
            YOUR CODE. YOUR COSMOS.
          </div>

          <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            Every developer
            <br />
            <span className="bg-linear-to-r from-violet-300 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              has a universe.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-400 md:text-lg">
            Transform your Github journey into an immersive,
            AI-narrated cinematic experience. Discover what
            you built, who you became, and where your code
            takes you next.
          </p>
        </motion.div>

        <form
          onSubmit={handleSubmit}
          className="mt-10 w-full max-w-xl"
        >
          <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xl sm:flex-row sm:items-center">

            <GitFork className="ml-2 hidden shrink-0 text-slate-400 sm:block" />

            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="GitFork username"
              aria-label="GitFork username"
              disabled={loading}
              required
              className="min-w-0 flex-1 bg-transparent px-3 py-3 text-white outline-none placeholder:text-slate-500"
            />

            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              aria-label="Review year"
              disabled={loading}
              className="rounded-lg bg-[#17132b] px-3 py-3 text-sm text-white outline-none"
            >
              <option value={2026}>2026</option>
              <option value={2025}>2025</option>
              <option value={2024}>2024</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 px-5 py-4 text-sm font-semibold transition hover:brightness-125 disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle className="animate-spin" size={18} />
              ) : (
                <>
                  Explore
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>

          {status && (
            <p role="status" className="mt-5 text-sm text-violet-300">
              {status}
            </p>
          )}

          {error && (
            <p role="alert" className="mt-5 text-sm text-red-400">
              {error}
            </p>
          )}
        </form>

        <div className="mt-12 flex flex-wrap justify-center gap-6 text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <GitFork size={15} />
            Real Github activity
          </span>

          <span className="flex items-center gap-2">
            <AudioLines size={15} />
            AI voice narration
          </span>

          <span className="flex items-center gap-2">
            <Globe size={15} />
            Interactive 3D universe
          </span>
        </div>

        <p className="mt-16 text-xs tracking-widest text-slate-500">
          BUILT FOR NETLIFY UNWRAPPED 2026
        </p>

      </section>
    </main>
  );
}
