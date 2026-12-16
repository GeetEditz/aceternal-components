"use client";

import type { ReactNode } from "react";

import { useVariant } from "@/lib/use-variant";
import { Dial, type DialItem } from "@/registry/dial/dial";

const VARIANTS = ["default", "paper", "eight", "media"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";
const p = (t: string): ReactNode => <p style={{ margin: 0 }}>{t}</p>;

const PROCESS: DialItem[] = [
  { label: "Listen", title: "Start by listening", body: p("We spend the first week on calls and in the room, until we can explain your business back to you.") },
  { label: "Sketch", title: "Draw it on paper", body: p("Layouts start as pencil lines. You see rough, honest options before anyone opens a design tool.") },
  { label: "Build", title: "Build the real thing", body: p("We go straight to a working page, so you react to something that scrolls and clicks.") },
  { label: "Test", title: "Break it on purpose", body: p("Slow phones, small screens, keyboards only. If it fails anywhere, it isn't done.") },
  { label: "Ship", title: "Ship it and stay", body: p("Launch day is the start. We stay on for the first month and fix whatever real people find.") },
];

const YEARS: DialItem[] = ["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"].map((y, i) => ({
  label: y,
  title: ["Two people and a press", "A shop on the high street", "The first book", "A new roof", "The type archive", "Four presses", "Eleven people", "Still folding by hand"][i]!,
  body: p("A line or two on what happened that year, set beside the wheel."),
}));

const swatch = (a: string, b: string): ReactNode => <div style={{ width: "min(100%, 360px)", aspectRatio: "16 / 9", borderRadius: 12, background: `linear-gradient(140deg, ${a}, ${b})` }} />;
const TRIPS: DialItem[] = [
  { label: "Lisbon", title: "Lisbon in March", body: p("Tiled streets and a very steep tram."), media: swatch("#f2b880", "#c8553d") },
  { label: "Porto", title: "Porto by train", body: p("The river, the bridges and a long lunch."), media: swatch("#5b8e7d", "#1f3b4d") },
  { label: "Madeira", title: "Madeira's levadas", body: p("Walking beside water in the hills."), media: swatch("#9ad1b2", "#2f6f5e") },
  { label: "Azores", title: "The Azores", body: p("Crater lakes and green on every side."), media: swatch("#8fb7e8", "#34527a") },
];

export function DialDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const paper = v === "paper";
  return (
    <main style={{ background: paper ? "#f4f1ea" : "#000", color: paper ? "#181613" : "#fff", fontFamily: SANS }}>
      {v === "default" ? <Dial items={PROCESS} accent="#ff7a45" /> : null}
      {v === "paper" ? <Dial items={PROCESS} accent="#2743d6" /> : null}
      {v === "eight" ? <Dial items={YEARS} step={11} per={0.7} accent="#8f7bff" /> : null}
      {v === "media" ? <Dial items={TRIPS} step={20} accent="#ffd23f" /> : null}
    </main>
  );
}
