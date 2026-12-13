"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import ExperiencePlayer from "@/components/experience/ExperiencePlayer";

function LoadingUniverse() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#050611] text-white">
      <LoaderCircle
        size={40}
        className="animate-spin text-violet-400"
      />

      <p>Entering a developer universe...</p>

      <p className="text-sm text-slate-400">
        Preparing your cinematic experience
      </p>
    </main>
  );
}

function SharedExperienceContent() {
  const params = useParams<{ shareId: string }>();
  const router = useRouter();
  const shareId = params.shareId;

  const [ready, setReady] = useState(false);
  const [watchJourney, setWatchJourney] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadExperience() {
      setReady(false);
      setError("");

      try {
        const response = await fetch(
          `/api/share?id=${encodeURIComponent(shareId)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Experience unavailable."
          );
        }

        if (controller.signal.aborted) return;

        sessionStorage.setItem(
          "techverse-experience",
          JSON.stringify({
            github: data.github,
            experience: data.experience,
          })
        );

        setReady(true);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load experience."
        );
      }
    }

    void loadExperience();

    return () => controller.abort();
  }, [shareId]);

  if (error) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#050611] px-6 text-center text-white">
        <h1 className="text-3xl font-bold">
          Universe unavailable
        </h1>

        <p className="text-slate-400">{error}</p>

        <button
          onClick={() => router.push("/")}
          className="rounded-full bg-violet-600 px-6 py-3"
        >
          Create your own universe
        </button>
      </main>
    );
  }

  if (!ready) {
    return <LoadingUniverse />;
  }

  if (!watchJourney) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#050611] px-6 text-center text-white">

      <div className="pointer-events-none absolute h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />

      <div className="relative z-10 w-full max-w-xl">

        <p className="mb-6 text-sm font-bold tracking-[0.4em] text-violet-400">
          TECHVERSE
        </p>

        <p className="text-sm tracking-widest text-slate-400">
          A DEVELOPER UNIVERSE HAS BEEN SHARED WITH YOU
        </p>

        <h1 className="mt-6 text-4xl font-black leading-tight md:text-6xl">
          Every developer has a universe.
        </h1>

        <p className="mt-6 text-base leading-relaxed text-slate-400">
          Discover your coding journey, developer identity,
          achievements and what comes next.
        </p>

        <button
          onClick={() => router.push("/")}
          className="mt-10 w-full rounded-2xl bg-violet-600 px-6 py-4 font-bold transition hover:bg-violet-500"
        >
          Create Your Own Universe
        </button>

        <button
          onClick={() => setWatchJourney(true)}
          className="mt-4 w-full rounded-2xl border border-white/20 bg-white/5 px-6 py-4 font-semibold transition hover:bg-white/10"
        >
          Watch Shared Journey
        </button>

        <p className="mt-10 text-xs tracking-widest text-slate-500">
          YOUR CODE. YOUR COSMOS.
        </p>

      </div>
    </main>
  );
}

return <ExperiencePlayer key={shareId} />;
}

export default function SharedExperiencePage() {
  return (
    <Suspense fallback={<LoadingUniverse />}>
      <SharedExperienceContent />
    </Suspense>
  );
}