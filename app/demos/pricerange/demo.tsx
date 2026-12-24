"use client";

import { useVariant } from "@/lib/use-variant";
import { PriceRange } from "@/registry/pricerange/pricerange";

const VARIANTS = ["default", "years", "tall", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

// The same on every load: a made-up shop with 214 lamps.
const PRICES = Array.from({ length: 214 }, (_, i) => {
  const r = (k: number) => Math.abs(Math.sin((i + 1) * k) * 43758.5453) % 1;
  return Math.round(24 + (i % 5 ? (r(12.9) + r(78.2) + r(37.7)) * 62 : 190 + (r(5.1) + r(9.3)) * 95));
});

const YEARS = Array.from({ length: 160 }, (_, i) => 1950 + Math.floor((Math.abs(Math.sin((i + 3) * 12.9) * 43758.5) % 1) * 75));
const euro = (n: number) => `€${n}`;
const LAMPS = { prices: PRICES, format: euro, words: ["lamp", "lamps"] as [string, string], style: { width: "min(520px, 100%)" } };

export function PriceRangeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <PriceRange {...LAMPS} defaultValue={[60, 180]} step={2} /> : null}
      {v === "years" ? <PriceRange label="Year" prices={YEARS} words={["film", "films"]} defaultValue={[1968, 1989]} style={LAMPS.style} /> : null}
      {v === "tall" ? <PriceRange {...LAMPS} bars={14} height={180} step={10} accent="#ff5b2e" defaultValue={[50, 200]} /> : null}
      {v === "dark" ? <PriceRange {...LAMPS} ink="#f4f4f5" paper="#09090b" accent="#c9f24b" defaultValue={[60, 180]} /> : null}
    </main>
  );
}
