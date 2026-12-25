"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { TraceWaterfall, type TraceWaterfallProps } from "@/registry/tracewaterfall/tracewaterfall";

const BASE: TraceWaterfallProps = {
  spans: [
    { id: "p", label: "Plan", start: 0, end: 1.6, cost: 0.012, color: "#2a2a30" },
    { id: "r", label: "Research", start: 1.6, end: 8.4, color: "#1f3bff" },
    { id: "r1", parent: "r", label: "Search trains", start: 1.7, end: 3.4, cost: 0.004 },
    { id: "r2", parent: "r", label: "Read 6 pages", start: 3.4, end: 6.9, cost: 0.021 },
    { id: "r3", parent: "r", label: "Sum up", start: 6.9, end: 8.4, cost: 0.016 },
    { id: "w", label: "Write", start: 4.2, end: 11.8, color: "#e8431a" },
    { id: "w1", parent: "w", label: "Look at old texts", start: 4.2, end: 5.6, cost: 0.006 },
    { id: "w2", parent: "w", label: "First draft", start: 7.1, end: 11.8, cost: 0.048 },
    { id: "c", label: "Check", start: 10.2, end: 13.4, color: "#0b7a50" },
    { id: "c1", parent: "c", label: "Prices", start: 10.2, end: 11.5, cost: 0.005 },
    { id: "c2", parent: "c", label: "Dates", start: 11.8, end: 13.4, cost: 0.007 },
  ],
  speed: 1.6,
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "euro", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", euro: "#ffffff", warm: "#f4ecdc" };

export function TraceWaterfallDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: TraceWaterfallProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "euro" ? { ...BASE, money: (n) => `${n.toFixed(3)} €` } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <TraceWaterfall key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
