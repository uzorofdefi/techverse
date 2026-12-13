
"use client";
import ShareCard from "./visuals/ShareCard";
import { cinematicAudio } from "@/lib/audio/cinematic";
import PortalVisual from "./visuals/PortalVisual";
import ClosingVisual from "./visuals/ClosingVisual";
import RoadmapVisual from "./visuals/RoadmapVisual";
import LanguageVisual from "./visuals/LanguageVisual";
import ActivityVisual from "./visuals/ActivityVisual";
import dynamic from "next/dynamic";
import StatsVisual from "./visuals/StatsVisual";
import IdentityVisual from "./visuals/IdentityVisual";
import type { Repository } from "@/components/universe/RepositoryUniverse";

const RepositoryUniverse = dynamic(
  () => import("@/components/universe/RepositoryUniverse"),
  { ssr: false }
);
import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Starfield from "@/components/universe/Starfield";
import type { DeveloperStory } from "@/lib/ai/schema";
interface GitHubData {
  developer: {
    contributionsCollection: {
        contributionCalendar: {
  totalContributions: number;
  weeks: {
    contributionDays: {
      date: string;
      contributionCount: number;
    }[];
  }[];
};
      totalCommitContributions: number;
      totalRepositoryContributions: number;
      totalPullRequestContributions: number;
      totalIssueContributions: number;
      commitContributionsByRepository: Repository[];
    };
  };
}
interface Experience {
  username: string;
  year: number;
  story: DeveloperStory;
  database: {
    storyId: string;
    shareId: string;
  };
}

const themes = {
  cosmic: "#28144d",
  neon: "#123c46",
  galaxy: "#302060",
  matrix: "#063b25",
  nebula: "#45143d",
  sunrise: "#50301c",
};

export default function ExperiencePlayer() {
  const router = useRouter();

  const [experience, setExperience] =
    useState<Experience | null>(null);

  const [ready, setReady] = useState(false);
  const [github, setGithub] = useState<GitHubData | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(
        "techverse-experience"
      );

      if (stored) {
        const data = JSON.parse(stored);

        if (data.experience?.story?.scenes?.length) {
          setExperience(data.experience);
          setGithub(data.github ?? null);
        }
      }
    } catch {
      setNotice("Unable to load your experience.");
    } finally {
      setReady(true);
    }
  }, []);

  const scenes = experience?.story.scenes ?? [];
  const scene = scenes[index];
  useEffect(() => {
  cinematicAudio.setMuted(muted);
}, [muted]);

useEffect(() => {
  if (playing) {
    void cinematicAudio.start().catch(console.warn);
  } else {
    cinematicAudio.pause();
  }
}, [playing]);

useEffect(() => {
  if (playing) {
    cinematicAudio.transition();
  }
}, [index, playing]);

useEffect(() => {
  return () => {
    cinematicAudio.destroy();
  };
}, []);
const fallbackVisuals = [
  "portal",
  "identity",
  "statistics",
  "repositories",
  "activity",
  "languages",
  "roadmap",
  "closing",
] as const;

const visualType =
  scene?.visualType ?? fallbackVisuals[index];
  useEffect(() => {
  if (!experience || !scene || !playing) return;

  const controller = new AbortController();

  let audio: HTMLAudioElement | null = null;
  let objectUrl: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let requestTimer: ReturnType<typeof setTimeout> | undefined;
  let utterance: SpeechSynthesisUtterance | null = null;

  let disposed = false;
  let fallbackStarted = false;
  let advanced = false;

  function advance() {
    if (disposed || advanced) return;

    advanced = true;

    if (timer) clearTimeout(timer);

    cinematicAudio.setNarrating(false);

    if (index < scenes.length - 1) {
      setIndex((previous) => previous + 1);
    } else {
      setPlaying(false);
    }
  }

  function subtitleFallback() {
    if (disposed || advanced) return;

    if (timer) clearTimeout(timer);

    cinematicAudio.setNarrating(false);
    setLoading(false);

    setNotice(
      "Voice unavailable. Continuing with subtitles."
    );

    timer = setTimeout(advance, 10000);
  }

  function browserNarration() {
    if (disposed || fallbackStarted || advanced) return;

    fallbackStarted = true;

    if (requestTimer) clearTimeout(requestTimer);

    controller.abort();

    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
    }

    setLoading(false);

    if (
      !("speechSynthesis" in window) ||
      !("SpeechSynthesisUtterance" in window)
    ) {
      subtitleFallback();
      return;
    }

    try {
      window.speechSynthesis.cancel();

      utterance = new SpeechSynthesisUtterance(
        scene!.narration
      );

      utterance.lang = "en-US";
      utterance.rate = 0.95;
      utterance.pitch = 0.95;
      utterance.volume = 1;

      const voices = window.speechSynthesis.getVoices();

      const englishVoice = voices.find(
        (voice) =>
          voice.lang.startsWith("en") &&
          voice.localService
      );

      if (englishVoice) {
        utterance.voice = englishVoice;
      }

      utterance.onstart = () => {
        if (disposed || advanced) return;
        cinematicAudio.setNarrating(true);
      };

      utterance.onend = advance;

      utterance.onerror = () => {
        if (!disposed && !advanced) {
          subtitleFallback();
        }
      };

      setNotice("Using alternative narration.");

      timer = setTimeout(() => {
        if (disposed || advanced) return;

        if (utterance) {
          utterance.onend = null;
          utterance.onerror = null;
        }

        window.speechSynthesis.cancel();
        advance();
      }, 30000);

      window.speechSynthesis.speak(utterance);

    } catch {
      subtitleFallback();
    }
  }

  async function playScene() {
    setLoading(true);
    setNotice("");

    if (muted) {
      setLoading(false);
      timer = setTimeout(advance, 10000);
      return;
    }

    requestTimer = setTimeout(
      browserNarration,
      12000
    );

    try {
      const response = await fetch("/api/narration", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          storyId: experience!.database.storyId,
          sceneId: scene!.id,
          voice: "daniel",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("Narration unavailable.");
      }

      const blob = await response.blob();

      if (disposed || fallbackStarted) return;

      objectUrl = URL.createObjectURL(blob);

      audio = new Audio(objectUrl);

      audioRef.current = audio;

      audio.onplaying = () => {
        if (disposed || fallbackStarted) return;

        if (requestTimer) clearTimeout(requestTimer);

        cinematicAudio.setNarrating(true);
        setLoading(false);
      };

      audio.onpause = () => {
        cinematicAudio.setNarrating(false);
      };

      audio.onended = advance;

      audio.onerror = browserNarration;

      await audio.play();

    } catch {
      if (!disposed) {
        browserNarration();
      }
    }
  }

  void playScene();

  return () => {
    disposed = true;

    controller.abort();

    if (timer) clearTimeout(timer);

    if (requestTimer) clearTimeout(requestTimer);

    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.onplaying = null;
      audio.onpause = null;
      audio.pause();
    }

    if (utterance) {
      utterance.onstart = null;
      utterance.onend = null;
      utterance.onerror = null;

      window.speechSynthesis.cancel();
    }

    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }

    cinematicAudio.setNarrating(false);

    audioRef.current = null;
  };
}, [experience, scene, index, playing, muted, scenes.length]);
  function changeScene(next: number) {
    setLoading(false);
    setNotice("");
    setIndex(Math.max(0, Math.min(next, scenes.length - 1)));
  }

  function togglePlayback() {
    setLoading(false);
    setPlaying((previous) => !previous);
  }

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#050611] text-white">
        Loading your universe...
      </main>
    );
  }

  if (!experience || !scene) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#050611] text-white">
        <h1 className="text-3xl font-bold">
          Your universe awaits.
        </h1>

        <button
          onClick={() => router.push("/")}
          className="rounded-xl bg-violet-600 px-6 py-3"
        >
          Create your experience
        </button>
      </main>
    );
  }

  return (
    <main className="techverse-player relative bg-[#050611] text-white">

      <Starfield />

      <motion.div
        animate={{
          background: `radial-gradient(ellipse at center, ${themes[scene.visualTheme]}, transparent 75%)`,
        }}
        transition={{ duration: 1.5 }}
        className="pointer-events-none absolute inset-0"
      />

      <header className="techverse-header relative z-10 flex items-center justify-between gap-2 px-4 py-3 md:p-6">

        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-sm text-white/60 hover:text-white"
        >
          <ArrowLeft size={18} />
          TECHVERSE
        </button>

        <span className="text-xs tracking-widest text-violet-300">
          {experience.username} / {experience.year}
        </span>

      </header>

      <div className="relative z-10 flex shrink-0 gap-1.5 px-4 pb-2 md:gap-2 md:px-6">
        {scenes.map((item, i) => (
          <button
            key={`${item.id}-${i}`}
            aria-label={`Go to scene ${i + 1}`}
            aria-current={i === index ? "step" : undefined}
            onClick={() => changeScene(i)}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i <= index ? "bg-violet-400" : "bg-white/10"
            }`}
          />
        ))}
      </div>

      <section className="techverse-stage relative z-10 text-center">

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 35, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -25 }}
            transition={{ duration: 0.8 }}
           className="techverse-chapter mx-auto w-full max-w-5xl" 
          >
            <p className="mb-2 text-[10px] tracking-[0.3em] md:mb-4 text-violet-300">
              CHAPTER {String(index + 1).padStart(2, "0")}
            </p>

            <h1 className="text-2xl font-bold leading-tight tracking-tight md:text-5xl">
              {scene.title}
            </h1>

            <p className="mt-2 text-sm text-violet-300 md:text-xl">
              {scene.subtitle}
            </p>

            <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-slate-300 md:text-base">
              {scene.narration}
            </p>
{visualType === "portal" && (
  <PortalVisual
    username={experience.username}
    year={experience.year}
  />
)}
{visualType === "identity" && (
  <div className="mt-10">
    <IdentityVisual
      name={experience.story.developerPersonality.name}
      description={
        experience.story.developerPersonality.description
      }
      strengths={
        experience.story.developerPersonality.strengths
      }
    />
  </div>
)}

{visualType === "statistics" && github && (
  <div className="mt-10">
    <StatsVisual
      commits={
        github.developer.contributionsCollection
          .totalCommitContributions
      }
      repositories={
        github.developer.contributionsCollection
          .totalRepositoryContributions
      }
      pullRequests={
        github.developer.contributionsCollection
          .totalPullRequestContributions
      }
      issues={
        github.developer.contributionsCollection
          .totalIssueContributions
      }
    />
  </div>
)}

{visualType === "repositories" && github && (
  <div className="mx-auto mt-10 w-full max-w-5xl">
    <RepositoryUniverse
      repositories={
        github.developer.contributionsCollection
          .commitContributionsByRepository
      }
    />
  </div>
)}
{visualType === "activity" && github && (
  <div className="mx-auto mt-8 w-full max-w-5xl">
    <ActivityVisual
      year={experience.year}
      weeks={
        github.developer.contributionsCollection
          .contributionCalendar.weeks
      }
    />
  </div>
)}
{visualType === "languages" && github && (
  <div className="mx-auto mt-8 w-full max-w-5xl">
    <LanguageVisual
      repositories={
        github.developer.contributionsCollection
          .commitContributionsByRepository
      }
    />
  </div>
)}
{visualType === "roadmap" && (
  <div className="mx-auto mt-8 w-full max-w-5xl">
    <RoadmapVisual
      year={experience.story.roadmap.year}
      headline={experience.story.roadmap.headline}
      recommendations={
        experience.story.roadmap.recommendations
      }
    />
  </div>
)}
{visualType === "closing" && (
  <div className="mt-8">
    <ClosingVisual
      username={experience.username}
      year={experience.year}
      personality={
        experience.story.developerPersonality.name
      }
      quote={experience.story.shareQuote}
    />
  </div>
)}
{visualType === "closing" && github && (
  <ShareCard
  storyId={experience.database.storyId}
shareId={experience.database.shareId}
    username={experience.username}
    year={experience.year}
    personality={
      experience.story.developerPersonality.name
    }
    quote={experience.story.shareQuote}
    commits={
      github.developer.contributionsCollection
        .totalCommitContributions
    }
    repositories={
      github.developer.contributionsCollection
        .totalRepositoryContributions
    }
    contributions={
      github.developer.contributionsCollection
        .contributionCalendar.totalContributions
    }
  />
)}
            {!playing && (
              <button
                onClick={togglePlayback}
                className="mx-auto mt-10 flex items-center gap-3 rounded-full bg-violet-600 px-8 py-4 font-semibold hover:bg-violet-500"
              >
                <Play size={20} />
                {index === 0 ? "Begin your journey" : "Play chapter"}
              </button>
            )}

            {loading && playing && (
              <p className="mt-8 animate-pulse text-sm text-violet-300">
                Preparing narration...
              </p>
            )}

            {notice && (
              <p role="status" className="mt-6 text-sm text-slate-400">
                {notice}
              </p>
            )}
          </motion.div>
        </AnimatePresence>

      </section>

      <footer className="techverse-controls relative z-20 flex items-center justify-center gap-4 border-t border-white/10 bg-[#050611]/90 px-3 pt-3 backdrop-blur-xl md:gap-6">

        <button
          aria-label="Previous chapter"
          disabled={index === 0}
          onClick={() => changeScene(index - 1)}
          className="disabled:opacity-30"
        >
          <ChevronLeft size={25} />
        </button>

        <button
          aria-label={playing ? "Pause" : "Play"}
          onClick={togglePlayback}
          className="rounded-full border border-white/20 bg-white/10 p-4"
        >
          {playing ? <Pause /> : <Play />}
        </button>

        <button
          aria-label="Next chapter"
          disabled={index === scenes.length - 1}
          onClick={() => changeScene(index + 1)}
          className="disabled:opacity-30"
        >
          <ChevronRight size={25} />
        </button>

        <button
          aria-label={muted ? "Unmute" : "Mute"}
          onClick={() => {
            setLoading(false);
            setMuted((previous) => !previous);
          }}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </button>

        <button
          aria-label="Restart journey"
          onClick={() => {
            setPlaying(false);
            changeScene(0);
          }}
        >
          <RotateCcw size={20} />
        </button>

        <span className="text-sm text-white/50">
          {index + 1} / {scenes.length}
        </span>

      </footer>
    </main>
  );
}
