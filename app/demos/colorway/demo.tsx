"use client";

import { useVariant } from "@/lib/use-variant";
import { Colorway } from "@/registry/colorway/colorway";

const VARIANTS = ["default", "solid", "slow", "three"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const COLOURS = [
  { id: "sun", name: "Marigold", swatch: "#ffb224", background: "#ffe3ad", note: "In stock" },
  { id: "sea", name: "Harbour blue", swatch: "#1d3bff", background: "#cfd8ff", note: "In stock" },
  { id: "red", name: "Tomato", swatch: "#f0431c", background: "#ffd2c4", note: "Three left" },
  { id: "ink", name: "Black", swatch: "#1b1b1f", background: "#cfcfd6", note: "In stock" },
  { id: "leaf", name: "Bottle green", swatch: "#0f6b4a", background: "#c3e6d4", note: "Back in May" },
];
const STRONG = COLOURS.map((c, i) => ({ ...c, background: c.swatch, ink: i === 0 || i === 2 ? "#111113" : "#fff" }));
const Chair = ({ color }: { color: string }) => (
  <svg viewBox="0 0 320 360" width="min(66%, 300px)" aria-hidden>
    <path d="M92 214L62 344M228 214l30 130M118 224l-10 104M202 224l10 104" stroke="#8a5a34" strokeWidth="11" strokeLinecap="round" />
    <path d="M70 34C70 14 90 8 160 8s90 6 90 26l-10 134H80z" fill={color} />
    <path d="M70 34C70 14 90 8 160 8s90 6 90 26l-2 26C230 44 200 40 160 40S90 44 72 60z" fill="#fff" opacity=".2" />
    <path d="M58 184c0-20 22-26 102-26s102 6 102 26-20 42-102 42-102-22-102-42z" fill={color} />
    <path d="M58 184c0-20 22-26 102-26s102 6 102 26c-14-10-46-13-102-13s-88 3-102 13z" fill="#fff" opacity=".28" />
  </svg>
);
const MAX = { maxWidth: 760, height: "min(600px, 84vh)" };

export function ColorwayDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Colorway options={COLOURS} style={MAX}>{(o) => <Chair color={o.swatch} />}</Colorway> : null}
      {v === "solid" ? <Colorway options={STRONG} style={MAX}>{() => <Chair color="#f4f4f5" />}</Colorway> : null}
      {v === "slow" ? <Colorway duration={2} options={COLOURS} style={MAX}>{(o) => <Chair color={o.swatch} />}</Colorway> : null}
      {v === "three" ? <Colorway defaultValue="red" options={COLOURS.slice(0, 3)} style={MAX}>{(o) => <Chair color={o.swatch} />}</Colorway> : null}
    </main>
  );
}
