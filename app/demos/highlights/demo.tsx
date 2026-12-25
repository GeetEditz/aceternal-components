"use client";

import type { CSSProperties, ReactNode } from "react";
import { useVariant } from "@/lib/use-variant";
import { Highlights, type Highlight, type HighlightsProps } from "@/registry/highlights/highlights";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* ---------- Highlights ---------- */
const slide = (bg: string, ink: string, title: string, art: ReactNode) => (
  <div style={{ position: "relative", height: "100%", background: bg, color: ink, overflow: "hidden" }}>
    <p style={{ position: "absolute", zIndex: 1, left: "clamp(24px, 4vw, 56px)", top: "clamp(24px, 4vw, 52px)", margin: 0, maxWidth: "min(440px, 80%)", fontSize: "clamp(24px, 2.7vw, 38px)", lineHeight: 1.08, letterSpacing: "-.035em", fontWeight: 600 }}>{title}</p>
    {art}
  </div>
);
const EASE = "cubic-bezier(.3,.95,.2,1)";
const box: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
const HIGHS: Highlight[] = [
  { id: "sun", label: "Forty hours of music", content: (a) => slide("#ffd23f", "#111", "Forty hours of music. From Monday breakfast to Friday night.", <svg viewBox="220 0 1200 680" preserveAspectRatio="xMidYMax slice" style={box}><circle cx="820" cy="430" r="190" fill="#ff5a2e" style={{ transition: `transform 4.8s ${EASE}`, transform: a ? "none" : "translateY(330px)" }} /><path d="M0 560h1700v120H0z" fill="#111" /></svg>) },
  { id: "weight", label: "Lighter than a book", content: (a) => slide("#1f3bff", "#fff", "Lighter than the book you would have taken instead.", <svg viewBox="370 330 790 350" preserveAspectRatio="xMaxYMax meet" style={{ ...box, top: "auto", height: "72%" }}><g style={{ transition: `transform 1.6s .35s cubic-bezier(.4,1.35,.5,1)`, transformOrigin: "760px 560px", transform: a ? "rotate(-9deg)" : "none" }}><rect x="380" y="548" width="760" height="24" rx="12" fill="#fff" /><rect x="930" y="428" width="150" height="120" rx="14" fill="#c9f24b" /><path d="M960 428v-26h90v26" fill="none" stroke="#c9f24b" strokeWidth="12" /><path d="M420 470h170v78H420z" fill="#ff5a2e" /><path d="M420 486h170v14H420z" fill="#fff" /></g><path d="M760 566l56 114H704z" fill="#fff" /></svg>) },
  { id: "room", label: "Fills the room", content: (a) => slide("#ff5a2e", "#111", "Fills the room, then stays out of the way.", <svg viewBox="230 0 1200 680" preserveAspectRatio="xMidYMax slice" style={box}>{[560, 430, 300, 170].map((r, i) => <circle key={r} cx="830" cy="560" r={r} fill={["#ff7a55", "#ff9b7f", "#ffc0ae", "#fff"][i]} style={{ transition: `transform 1.5s ${0.3 + (3 - i) * 0.13}s ${EASE}`, transformOrigin: "830px 560px", transform: a ? "none" : "scale(.18)" }} />)}<circle cx="830" cy="560" r="62" fill="#111" /></svg>) },
  { id: "repair", label: "Made to be opened", content: (a) => slide("#e9e9ec", "#111", "Four screws. Everything inside can be replaced.", <svg viewBox="480 170 660 480" preserveAspectRatio="xMaxYMax meet" style={{ ...box, top: "auto", height: "80%" }}>{["#111", "#1f3bff", "#ff5a2e", "#fff"].map((c, i) => <g key={c} style={{ transition: `transform 1.4s ${0.3 + i * 0.07}s ${EASE}`, transform: a ? `translate(${(i - 1.5) * 128}px, ${(i - 1.5) * -44}px)` : "none" }}><path d="M700 330l210-72v230l-210 72z" fill={c} />{i === 3 ? <><circle cx="805" cy="409" r="58" fill="#111" /><circle cx="805" cy="409" r="22" fill="#fff" /></> : null}</g>)}</svg>) },
  { id: "colours", label: "Four colours", content: (a) => slide("#111113", "#fff", "In four colours, all of them on purpose.", <div style={{ ...box, display: "flex", alignItems: "flex-end" }}>{["#fbfbfa", "#ff5a2e", "#c9f24b", "#1f3bff"].map((c, i) => <div key={c} style={{ flex: 1, height: `${62 - i * 9}%`, background: c, transition: `transform 1.2s ${0.25 + i * 0.09}s ${EASE}`, transform: a ? "none" : "translateY(86%)" }} />)}</div>) },
];

const VARIANTS = ["default", "dark", "small", "still"] as const;
export function HighlightsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const dark = v === "dark";
  const look: Partial<HighlightsProps> = dark ? { ink: "#f4f4f5", paper: "#232327" } : v === "small" ? { cardWidth: 560, height: "380px", gap: 12, radius: 18 } : v === "still" ? { autoPlay: false } : {};
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", padding: "24px 0", background: dark ? "#0c0c0e" : "#ffffff", fontFamily: SANS }}>
      <Highlights items={HIGHS} label="The radio, in short" {...look} />
    </main>
  );
}
