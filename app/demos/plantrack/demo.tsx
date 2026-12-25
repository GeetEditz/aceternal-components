"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { PlanTrack, type PlanTrackProps } from "@/registry/plantrack/plantrack";

const BASE: PlanTrackProps = {
  steps: [
    { id: "a", label: "Read the brief", plan: 12, real: 9 },
    { id: "b", label: "Write the words", plan: 26, real: 25, after: ["a"] },
    { id: "c", label: "Draw the page", plan: 24, real: 41, after: ["a"] },
    { id: "d", label: "Build it", plan: 30, real: 33, after: ["b", "c"] },
    { id: "e", label: "Test it", plan: 14, real: 12, after: ["d"] },
  ],
  speed: 9,
};
const VARIANTS = ["default", "dark", "early", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", early: "#ffffff", warm: "#f4ecdc" };

export function PlanTrackDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: PlanTrackProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "early" ? { ...BASE, late: "#a86800" } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <PlanTrack key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
