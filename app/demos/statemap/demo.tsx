"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { StateMap, type StateMapProps } from "@/registry/statemap/statemap";

const BASE: StateMapProps = {
  pace: 1.1,
  states: [
    { id: "p", label: "Planning", color: "#1f3bff", col: 0, row: 0 },
    { id: "t", label: "Using a tool", color: "#6b4fd8", col: 1, row: 0 },
    { id: "r", label: "Reading", color: "#0b7a50", col: 2, row: 0 },
    { id: "m", label: "Memory", color: "#2a2a30", col: 0, row: 1 },
    { id: "y", label: "Waiting for you", color: "#a86800", col: 1, row: 1 },
    { id: "f", label: "Fixing", color: "#e8431a", col: 2, row: 1 },
  ],
  ways: [["p", "m"], ["m", "p"], ["p", "t"], ["t", "r"], ["r", "p"], ["t", "y"], ["y", "t"], ["r", "f"], ["f", "r"]],
  run: ["p", "m", "p", "t", "r", "p", "t", "y", "t", "r", "f", "r", "f", "r", "p"],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "fast", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", fast: "#ffffff", warm: "#f4ecdc" };

export function StateMapDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: StateMapProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "fast" ? { ...BASE, pace: 0.35 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <StateMap key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
