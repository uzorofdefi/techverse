import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://techverse-2026.netlify.app"),

  title: "TechVerse — Your Code. Your Cosmos.",

  description:
    "Discover your developer universe. Transform your GitHub activity into a personalized cinematic journey with AI narration, interactive 3D worlds, achievements and a roadmap for your future.",

  applicationName: "TechVerse",

  authors: [{ name: "Uzor" }],

  keywords: [
    "TechVerse",
    "GitHub Wrapped",
    "Developer Year in Review",
    "AI Storytelling",
    "Developer Analytics",
    "Netlify Unwrapped 2026",
  ],

  openGraph: {
    title: "TechVerse — Your Code. Your Cosmos.",
    description:
      "Every developer has a universe. Discover yours through an AI-powered cinematic journey.",
    url: "https://techverse-2026.netlify.app",
    siteName: "TechVerse",
    type: "website",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "TechVerse — Your Code. Your Cosmos.",
    description:
      "Explore your GitHub journey through an interactive cinematic universe.",
    creator: "@uzor_of_defi",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}