"use client";

import { STILLS } from "@/lib/demo-stills";
import { useVariant } from "@/lib/use-variant";
import { Ferris } from "@/registry/ferris/ferris";

/* eslint-disable @next/next/no-img-element */
const FILMS = STILLS.map((s, i) => ({ id: String(i), title: s.title, media: <img src={s.src} alt="" />, ratio: [16 / 9, 16 / 9, 4 / 3, 16 / 9, 3 / 2][i % 5] }));

const VARIANTS = ["default", "dark", "quick", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","quick":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, quick: { length: 2 }, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function FerrisDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <main style={{ minHeight: "100vh", background: PAGE[v], fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}><Ferris key={v} items={FILMS} onOpen={() => {}} {...LOOK[v]} /></main>;
}
