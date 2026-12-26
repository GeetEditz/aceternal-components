"use client";

import { useVariant } from "@/lib/use-variant";
import { Smoulder } from "@/registry/smoulder/smoulder";

const TAGS = [{ text: "Early risers", x: 100, y: -2 }, { text: "Dirt under every nail", x: 0, y: 95 }];

const VARIANTS = ["default", "dark", "short", "warm"] as const;
const PAGE = {"default":"#f7eee7","dark":"#121214","short":"#ffffff","warm":"#e6efe0"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#ff6a2b" }, short: { paper: "#ffffff", accent: "#2440ff", length: 0.8, spread: 9 }, warm: { ink: "#0d2a1c", paper: "#e6efe0", accent: "#0f9d58" } };

export function SmoulderDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <main style={{ minHeight: "100vh", background: PAGE[v], fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}><Smoulder key={v} label={v === "short" ? undefined : "A bit about us"} tags={v === "short" ? [] : TAGS} {...LOOK[v]}>{v === "short" ? "Good bread takes a night. We start at four." : "We think a garden needs patience. That’s why we keep our crew small and our hands in the soil, so every plant gets the time it asks for. We start gardens from nothing or bring old ones back."}</Smoulder></main>;
}
