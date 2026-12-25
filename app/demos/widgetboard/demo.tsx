"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { WidgetBoard, type Tile, type WidgetBoardProps } from "@/registry/widgetboard/widgetboard";
import { Batteries, Calendar, Clock, Music, Rings, Weather, type Sky } from "@/registry/widgets/widgets";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";
const H = (label: string, sky: Sky, value: number) => ({ label, sky, value });
const weather = <Weather city="Lisbon" text="Sunny spells" sky="sun" now={24} high={27} low={16} hours={[H("14", "sun", 24), H("15", "sun", 26), H("16", "cloud", 27), H("17", "cloud", 25), H("18", "rain", 22), H("19", "night", 19)]} days={[{ label: "Fri", sky: "sun", low: 16, high: 27 }, { label: "Sat", sky: "cloud", low: 15, high: 23 }, { label: "Sun", sky: "rain", low: 13, high: 19 }, { label: "Mon", sky: "cloud", low: 12, high: 21 }, { label: "Tue", sky: "sun", low: 14, high: 25 }]} />;
const calendar = <Calendar events={[{ title: "Breakfast with Noor", time: "09:00 to 10:00" }, { title: "Print proofs", time: "13:30 to 14:15", color: "#1f3bff" }, { title: "Swimming", time: "18:00 to 19:00", color: "#0e9f6e" }, { title: "Call Marek", time: "20:15", color: "#ffb21a" }]} />;
const rings = <Rings rings={[{ label: "Move", value: 540, goal: 620, unit: "kcal", color: "#ff375f" }, { label: "Exercise", value: 41, goal: 30, unit: "min", color: "#a6ff00" }, { label: "Stand", value: 8, goal: 12, unit: "hrs", color: "#1eeaef" }]} />;
const batteries = <Batteries devices={[{ name: "Phone", kind: "phone", level: 82 }, { name: "Laptop", kind: "laptop", level: 46, charging: true }, { name: "Watch", kind: "watch", level: 64 }, { name: "Headphones", kind: "headphones", level: 14 }]} />;
const cover = <svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#ffd23f" /><circle cx="62" cy="44" r="26" fill="#e6321b" /><path d="M0 62h100v38H0z" fill="#17171a" /><path d="M16 74h52M32 84h48" stroke="#ffd23f" strokeWidth="4" /></svg>;
const music = <Music title="Last train" artist="The Halden Line" cover={cover} length={214} position={71} defaultPlaying />;
const START: Tile[] = [
  { id: "weather", label: "Weather", size: "wide", content: weather },
  { id: "clock", label: "Clock", size: "small", sizes: ["small", "wide"], content: <Clock city="Lisbon" timeZone="Europe/Lisbon" /> },
  { id: "rings", label: "Activity", size: "small", sizes: ["small", "wide"], content: rings },
  { id: "calendar", label: "Calendar", size: "large", content: calendar },
  { id: "music", label: "Music", size: "wide", sizes: ["small", "wide"], content: music },
  { id: "batteries", label: "Batteries", size: "small", content: batteries },
  { id: "tokyo", label: "Tokyo", size: "small", sizes: ["small", "wide"], content: <Clock city="Tokyo" timeZone="Asia/Tokyo" paper="#ffffff" ink="#0c0c0e" /> },
];
const Wall = () => (
  <svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <rect width="1200" height="900" fill="#ffb59a" /><circle cx="860" cy="330" r="250" fill="#ff7a4d" /><path d="M0 520c220-150 420-120 640 10s380 110 560-30v400H0z" fill="#2f6bff" /><path d="M0 700c260-120 480-60 700 20s360 60 500-30v210H0z" fill="#1737b8" />
  </svg>
);
const num = (id: string, label: string, value: string, note: string, size: Tile["size"], bg: string, ink: string): Tile => ({
  id, label, size, content: (
    <div style={{ height: "100%", boxSizing: "border-box", padding: 18, display: "flex", flexDirection: "column", background: bg, color: ink, fontSize: 15 }}>
      <span style={{ fontWeight: 600 }}>{label}</span><strong style={{ marginTop: "auto", fontSize: 38, lineHeight: 1, letterSpacing: "-.045em", fontWeight: 600 }}>{value}</strong><span style={{ marginTop: 6 }}>{note}</span>
    </div>
  ),
});
const NUMBERS = [num("sales", "Sales", "€48,210", "12% more than last week", "wide", "#1f3bff", "#fff"), num("open", "Open orders", "37", "5 are late", "small", "#ffd23f", "#111"), num("team", "At work", "14", "of 16 people", "small", "#fff", "#111"), num("visits", "Visits", "9,304", "since Monday", "small", "#0a4a36", "#f1ffd2"), num("stock", "Lamps in stock", "1,120", "Enough for three weeks", "wide", "#fff", "#111"), num("mail", "Unread", "8", "oldest: 2 hours", "small", "#ff5a2e", "#111")];
function Board({ first, ...look }: { first: Tile[] } & Partial<WidgetBoardProps>) {
  const [tiles, setTiles] = useState(first);
  return <WidgetBoard {...look} tiles={tiles} onChange={setTiles} />;
}

const VARIANTS = ["default", "work", "fixed", "small"] as const;
export function WidgetBoardDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const plain = v === "work" ? "#e6e6ea" : v === "small" ? "#0c0c0e" : null;
  return (
    <main style={{ position: "relative", minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", padding: "48px clamp(20px, 5vw, 60px) 40px", background: plain ?? "#1737b8", overflow: "hidden", fontFamily: SANS }}>
      {plain ? null : <Wall />}
      {v === "default" ? <Board first={START} /> : null}
      {v === "work" ? <Board first={NUMBERS} radius={18} gap={14} /> : null}
      {v === "fixed" ? <Board first={START.map((t) => ({ ...t, sizes: [t.size] }))} removable={false} /> : null}
      {v === "small" ? <Board first={START} cell={120} gap={16} radius={24} ink="#ffffff" paper="#3a3a40" /> : null}
    </main>
  );
}
