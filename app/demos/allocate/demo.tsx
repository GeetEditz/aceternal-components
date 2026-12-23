"use client";

import { useVariant } from "@/lib/use-variant";
import { Allocate } from "@/registry/allocate/allocate";

const VARIANTS = ["default", "time", "two", "many"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const PARTS = [
  { id: "ads", label: "Advertising", share: 38, color: "#1d3bff" },
  { id: "events", label: "Events", share: 27, color: "#111113" },
  { id: "content", label: "Content", share: 21, color: "#ff5b2e", ink: "#111113" },
  { id: "tools", label: "Tools", share: 14, color: "#c9f24b", ink: "#111113" },
];
const WEEK = [
  { id: "make", label: "Making", share: 50, color: "#0f6b4a" },
  { id: "meet", label: "Meetings", share: 30, color: "#ffb224", ink: "#111113" },
  { id: "learn", label: "Learning", share: 20, color: "#b9a4ff", ink: "#111113" },
];
const TWO = [
  { id: "me", label: "You", share: 50, color: "#111113" },
  { id: "you", label: "Your friend", share: 50, color: "#ff5b2e", ink: "#111113" },
];
const SIX = [...PARTS.map((p, i) => ({ ...p, share: [30, 20, 15, 13][i]! })), { id: "travel", label: "Travel", share: 12, color: "#b9a4ff", ink: "#111113" }, { id: "rest", label: "Reserve", share: 10, color: "#8b8b94", ink: "#111113" }];
const MAX = { maxWidth: 680 };

export function AllocateDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Allocate label="Marketing, spring" total={48000} parts={PARTS} style={MAX} /> : null}
      {v === "time" ? <Allocate label="Your week" total={40} format={(h) => `${Math.round(h)} h`} parts={WEEK} style={MAX} /> : null}
      {v === "two" ? <Allocate label="Split the bill" total={86} parts={TWO} style={MAX} /> : null}
      {v === "many" ? <Allocate label="Year" total={120000} min={2} parts={SIX} style={MAX} /> : null}
    </main>
  );
}
