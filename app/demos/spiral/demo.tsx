"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Spiral, type SpiralProps } from "@/registry/spiral/spiral";

const BASE: SpiralProps = {
  rounds: [
    { id: "1", title: "First draft", note: "Too long, and the price is missing", score: 54 },
    { id: "2", title: "Second draft", note: "Shorter. The ending is still vague", score: 73 },
    { id: "3", title: "Third draft", note: "Clear, with one wrong date", score: 86 },
    { id: "4", title: "Final", note: "Everything checked", score: 95 },
  ],
};
const VARIANTS = ["default", "dark", "goal", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", goal: "#ffffff", warm: "#f4ecdc" };

export function SpiralDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: SpiralProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "goal" ? { ...BASE, goal: 80 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Spiral key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
