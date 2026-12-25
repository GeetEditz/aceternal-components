"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Rerank, type RerankProps } from "@/registry/rerank/rerank";

const BASE: RerankProps = {
  question: "How do I change my key without a break?",
  items: [
    { id: "1", title: "How to make a key", text: "Go to settings, press New key and copy it.", color: "#1f3bff", alike: 0.91, answers: 0.34 },
    {
      id: "2",
      title: "Changing keys safely",
      text: "Make the new key first, then switch, then remove the old one.",
      color: "#0b7a50",
      alike: 0.84,
      answers: 0.97,
    },
    { id: "3", title: "All about safety", text: "Every key is stored safely.", color: "#a86800", alike: 0.82, answers: 0.21 },
    { id: "4", title: "What is new in May", text: "An old key now works for one more day.", color: "#e8431a", alike: 0.74, answers: 0.88 },
    { id: "5", title: "The day it went wrong", text: "The old key was removed too early.", color: "#6b4fd8", alike: 0.7, answers: 0.71 },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "one", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", one: "#ffffff", warm: "#f4ecdc" };

export function RerankDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: RerankProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "one" ? { ...BASE, defaultKeep: 1 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Rerank key={v} {...props} />
      </div>
    </main>
  );
}
