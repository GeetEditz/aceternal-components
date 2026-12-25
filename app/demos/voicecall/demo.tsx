"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { VoiceCall, type VoiceCallProps } from "@/registry/voicecall/voicecall";

const BASE: VoiceCallProps = {
  people: [{ name: "Maya", color: "#e8431a" }, { name: "Assistant", color: "#1f3bff" }],
  gap: [
    { label: "Hear the end", ms: 180, color: "#2a2a30" },
    { label: "Understand", ms: 70, color: "#6b4fd8" },
    { label: "Think", ms: 250, color: "#1f3bff" },
    { label: "Speak", ms: 120, color: "#e8431a" },
  ],
  turns: [
    { who: 0, text: "Hello, I think I paid twice in April.", start: 0.4, end: 3 },
    {
      who: 1,
      text: "I can see both payments. The second one was made on the third of April, and I can send it back to you today.",
      start: 3.62,
      end: 10.2,
    },
    { who: 0, text: "Yes please, do that.", start: 11, end: 12.6 },
    { who: 1, text: "Done. You will have it on Thursday.", start: 13.22, end: 15.8 },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "plain", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", plain: "#ffffff", warm: "#f4ecdc" };

export function VoiceCallDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: VoiceCallProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "plain" ? { ...BASE, gap: [] } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <VoiceCall key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
