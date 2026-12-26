import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "صحیفه برهان | Sahifeh Borhan — نفس دیجیتال نهج‌البلاغه (7-Agent Universal LLM Platform)",
  description:
    "The Digital Living Soul of Nahj al-Balagha — Hierarchical 7-Agent Wisdom Council supporting ANY Local (Ollama, vLLM, LM Studio, Offline) or Cloud API Key (Gemini, OpenAI, Claude, OpenRouter, Custom).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" className="dark">
      <body className="min-h-screen antialiased selection:bg-amber-400/25 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
