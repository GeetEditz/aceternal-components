"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Belief, type BeliefProps } from "@/registry/belief/belief";

const BASE: BeliefProps = {
  question: "Is the old bridge safe for bicycles?",
  sources: [
    { id: "1", title: "City page", why: "Open to all traffic", pull: 0.35 },
    { id: "2", title: "News, March", why: "Planks found loose", pull: -0.75 },
    { id: "3", title: "Report, June", why: "Planks replaced", pull: 0.8 },
    { id: "4", title: "Cycling club", why: "Used every day since", pull: 0.55 },
  ],
};
const VARIANTS = ["default", "dark", "ends", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", ends: "#ffffff", warm: "#f4ecdc" };

export function BeliefDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: BeliefProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "ends" ? { ...BASE, ends: ["Unsafe", "Safe"] } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Belief key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
