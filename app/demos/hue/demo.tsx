"use client";

import { useVariant } from "@/lib/use-variant";
import { Hue } from "@/registry/hue/hue";

const VARIANTS = ["default", "large", "strict", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const COLOURS = ["#1d3bff", "#ff5b2e", "#c9f24b", "#0f6b4a", "#d9d4ff"];
const WIDE = { width: "min(480px, 100%)" };

export function HueDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Hue defaultValue="#ff5b2e" swatches={COLOURS} style={WIDE} /> : null}
      {v === "large" ? <Hue need={3} defaultValue="#8a7bff" style={WIDE} /> : null}
      {v === "strict" ? <Hue need={7} defaultValue="#0f6b4a" style={WIDE} /> : null}
      {v === "dark" ? <Hue ink="#f4f4f5" paper="#09090b" defaultValue="#c9f24b" swatches={COLOURS} style={WIDE} /> : null}
    </main>
  );
}
