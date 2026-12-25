"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Sequence, type SequenceProps } from "@/registry/sequence/sequence";

const BASE: SequenceProps = {
  actors: [
    { id: "y", name: "You", color: "#2a2a30" },
    { id: "l", name: "Lead", color: "#1f3bff" },
    { id: "r", name: "Rui", color: "#e8431a" },
    { id: "c", name: "Cleo", color: "#0b7a50" },
  ],
  messages: [
    { from: "y", to: "l", text: "The shop is broken" },
    { from: "l", to: "l", text: "Make a plan" },
    { from: "l", to: "r", text: "Find the cause" },
    { from: "l", to: "c", text: "Open a copy" },
    { from: "c", to: "l", text: "Copy is open", reply: true },
    { from: "r", to: "l", text: "Empty basket", reply: true },
    { from: "l", to: "c", text: "Fix it" },
    { from: "c", to: "c", text: "Test, again" },
    { from: "c", to: "l", text: "All tests pass", reply: true },
    { from: "l", to: "y", text: "It works again", reply: true },
  ],
  boxes: [{ label: "Same time", first: 2, last: 5 }],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "fast", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", fast: "#ffffff", warm: "#f4ecdc" };

export function SequenceDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: SequenceProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "fast" ? { ...BASE, pace: 4 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Sequence key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
