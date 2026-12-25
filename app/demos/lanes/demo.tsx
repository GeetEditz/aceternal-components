"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Lanes, type LanesProps } from "@/registry/lanes/lanes";

const BASE: LanesProps = {
  lanes: [
    { id: "p", name: "Planner", color: "#26262b" },
    { id: "r", name: "Research", color: "#1f3bff" },
    { id: "w", name: "Writer", color: "#e8421a" },
    { id: "c", name: "Checker", color: "#0b7a50" },
  ],
  jobs: [
    { id: "1", lane: "p", label: "Split up the work", start: 0, end: 2.6 },
    { id: "2", lane: "r", label: "Find sources", start: 2.9, end: 7, from: "1" },
    { id: "3", lane: "w", label: "Outline", start: 3.2, end: 6, from: "1" },
    { id: "4", lane: "w", label: "Write the draft", start: 7.4, end: 12, from: "2" },
    { id: "5", lane: "r", label: "Look up prices", start: 8, end: 11 },
    { id: "6", lane: "c", label: "Check the facts", start: 12.3, end: 15.6, from: "4" },
    { id: "7", lane: "p", label: "Put it together", start: 16, end: 19, from: "6" },
  ],
  span: 13,
  speed: 1.5,
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "fast", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", fast: "#ffffff", warm: "#f4ecdc" };

export function LanesDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: LanesProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "fast" ? { ...BASE, speed: 4 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Lanes key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
