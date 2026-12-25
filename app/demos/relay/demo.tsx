"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Relay, type RelayProps } from "@/registry/relay/relay";

const BASE: RelayProps = {
  title: "Why did guests leave early?",
  runners: [
    { id: "a", name: "Ada", role: "Sorts", color: "#1f3bff", seconds: 2.4, notes: ["reads 240 answers", "picks out 61"] },
    { id: "b", name: "Bo", role: "Studies", color: "#e8431a", seconds: 3.4, notes: ["groups them", "finds 3 reasons", "adds numbers"] },
    { id: "c", name: "Cleo", role: "Writes", color: "#0b7a50", seconds: 3, notes: ["drafts one page", "adds a chart"] },
    { id: "d", name: "Dov", role: "Checks", color: "#6b4fd8", seconds: 2, notes: ["checks every number", "says yes"] },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "words", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", words: "#ffffff", warm: "#f4ecdc" };

export function RelayDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: RelayProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "words" ? { ...BASE, words: { pause: "Stop", go: "Go", again: "Once more" } } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Relay key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
