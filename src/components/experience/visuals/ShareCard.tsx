"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  Download,
  Share2,
  Sparkles,
  LoaderCircle,
} from "lucide-react";

interface ShareCardProps {
  storyId: string;
  shareId: string;
  username: string;
  year: number;
  personality: string;
  quote: string;
  commits: number;
  repositories: number;
  contributions: number;
}

export default function ShareCard({
  storyId,
  shareId,
  username,
  year,
  personality,
  quote,
  commits,
  repositories,
  contributions,
}: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
const [publishing, setPublishing] = useState(false);
const [publicLink, setPublicLink] = useState("");
const [copied, setCopied] = useState(false);
  async function downloadCard() {
    if (!cardRef.current || downloading) return;

    setDownloading(true);
    setError("");

    try {
      await document.fonts.ready;

      const image = await toPng(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: "#090716",
      });

      const link = document.createElement("a");

      link.download = `techverse-${username}-${year}.png`;
      link.href = image;
      link.click();
    } catch (err) {
      console.error(err);
      setError("Unable to download card. Please try again.");
    } finally {
      setDownloading(false);
    }
  }
async function publishAndCopyLink() {
  if (publishing) return;

  setPublishing(true);
  setError("");

  try {
    let link = publicLink;

    if (!link) {
      const response = await fetch("/api/share", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          storyId,
          shareId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to publish experience."
        );
      }

      link = `${window.location.origin}${data.path}`;
      setPublicLink(link);
    }

    await navigator.clipboard.writeText(link);

    setCopied(true);
    setTimeout(() => setCopied(false), 3000);

  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to copy link."
    );
  } finally {
    setPublishing(false);
  }
}
  function shareOnX() {
    const text = `My ${year} developer identity: ${personality}.

${commits} commits.
${repositories} repository contributions.
${contributions} total contributions.

Discover your developer universe with TechVerse.`;

    const url =
      "https://twitter.com/intent/tweet?text=" +
      encodeURIComponent(text) +
      "&url=" +
      encodeURIComponent(publicLink || window.location.origin);

    window.open(url, "_blank", "noopener,noreferrer");
  }

  const stats = [
    { label: "COMMITS", value: commits },
    { label: "REPOSITORY CONTRIBUTIONS", value: repositories },
    { label: "CONTRIBUTIONS", value: contributions },
  ];

  return (
    <div className="mx-auto mt-10 w-full max-w-xl">

      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-3xl border border-violet-400/30 p-7 text-left md:p-10"
        style={{
          background:
            "radial-gradient(circle at 85% 15%, #392065 0%, #120d29 35%, #090716 75%)",
          fontFamily: "Arial, sans-serif",
          color: "#ffffff",
        }}
      >

        {Array.from({ length: 45 }, (_, index) => (
          <div
            key={index}
            className="absolute rounded-full"
            style={{
              left: `${(index * 37 + 11) % 100}%`,
              top: `${(index * 23 + 7) % 100}%`,
              width: index % 5 === 0 ? 3 : 1,
              height: index % 5 === 0 ? 3 : 1,
              backgroundColor: "#ffffff",
              opacity: 0.15 + (index % 5) * 0.1,
            }}
          />
        ))}

        <div
          className="absolute -right-20 -top-20 h-72 w-72 rounded-full"
          style={{
            border: "1px solid #a78bfa30",
            boxShadow: "0 0 80px #7c3aed20",
          }}
        />

        <div
          className="absolute -right-10 -top-10 h-52 w-52 rounded-full"
          style={{
            border: "1px solid #a78bfa30",
          }}
        />

        <div className="relative z-10">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-2">
              <Sparkles size={22} color="#c4b5fd" />

              <span className="text-sm font-bold tracking-widest">
                TECHVERSE
              </span>
            </div>

            <span className="text-sm text-violet-300">
              {year} EDITION
            </span>

          </div>

          <p className="mt-12 text-xs tracking-[0.3em] text-violet-300">
            DEVELOPER IDENTITY
          </p>

          <h2
            className="mt-4 break-words text-4xl font-black leading-tight md:text-5xl"
            style={{ color: "#ddd6fe" }}
          >
            {personality}
          </h2>

          <p className="mt-3 text-sm text-slate-300">
            @{username}
          </p>

          <div className="my-8 h-px bg-white/15" />

          <div className="grid grid-cols-3 gap-3">

            {stats.map((stat) => (
              <div key={stat.label}>

                <p className="text-2xl font-bold text-white md:text-3xl">
                  {stat.value.toLocaleString()}
                </p>

                <p className="mt-2 text-[9px] leading-relaxed tracking-wider text-violet-300">
                  {stat.label}
                </p>

              </div>
            ))}

          </div>

          <div className="my-8 h-px bg-white/15" />

          <p className="break-words text-lg italic leading-relaxed text-violet-100">
            “{quote}”
          </p>

          <div className="mt-10">

            <p className="text-xs font-bold tracking-widest text-violet-300">
              YOUR CODE. YOUR COSMOS.
            </p>

            <p className="mt-2 text-[10px] text-slate-400">
              techverse-2026.netlify.app
            </p>

          </div>

        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">

        <button
          onClick={downloadCard}
          disabled={downloading}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
        >
          {downloading ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Download size={18} />
          )}

          {downloading ? "Generating..." : "Download Card"}
        </button>
{publicLink && (
  <div className="mt-4 rounded-xl border border-violet-400/20 bg-violet-500/5 p-3">
    <p className="mb-2 text-xs text-violet-300">
      Your public universe link
    </p>

    <input
      readOnly
      value={publicLink}
      onFocus={(event) => event.target.select()}
      className="w-full rounded-lg bg-black/20 p-3 text-xs text-white outline-none"
    />

    <p className="mt-2 text-xs text-slate-400">
      Anyone with this link can experience your journey.
    </p>
  </div>
)}
        <button
  onClick={publishAndCopyLink}
  disabled={publishing}
  className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
>
  {publishing ? (
    <LoaderCircle size={18} className="animate-spin" />
  ) : (
    <Share2 size={18} />
  )}

  {publishing
    ? "Publishing..."
    : copied
      ? "Link Copied!"
      : publicLink
        ? "Copy Link"
        : "Publish & Copy Link"}
</button>

<button
  onClick={shareOnX}
  className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold transition hover:bg-white/10"
>
  <Share2 size={18} />
  Share on X
</button>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}

    </div>
  );
}