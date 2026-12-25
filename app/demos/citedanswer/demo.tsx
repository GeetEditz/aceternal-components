"use client";

import { useVariant } from "@/lib/use-variant";
import { CitedAnswer, type CitedAnswerProps } from "@/registry/citedanswer/citedanswer";

const BASE: CitedAnswerProps = {
  answer: [
    { text: "The night train to the coast runs again from June.", cites: ["a"] },
    { text: "It leaves at 22:10 and arrives before breakfast.", cites: ["a", "b"] },
    { text: "Bicycles are allowed, but only with a booking.", cites: ["c"] },
  ],
  sources: [
    { id: "a", title: "Summer timetable", from: "Railway, page 14", quote: "From 6 June the night service returns, daily except Saturday." },
    { id: "b", title: "Station notice", from: "Central station", quote: "Departure 22:10, platform 3. Arrival 06:48." },
    {
      id: "c",
      title: "Travelling with a bicycle",
      from: "Railway help page",
      quote: "Eight places on every night train. Please book one with your ticket.",
    },
  ],
};
const VARIANTS = ["default", "dark", "short", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", short: "#ffffff", warm: "#f4ecdc" };

export function CitedAnswerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: CitedAnswerProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "short" ? { ...BASE, answer: [{ text: "Bicycles are allowed, but only with a booking.", cites: ["c"] }] } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <CitedAnswer key={v} {...props} />
      </div>
    </main>
  );
}
