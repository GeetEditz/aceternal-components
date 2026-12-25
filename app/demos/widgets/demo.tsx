"use client";

import type { ReactNode } from "react";
import { useVariant } from "@/lib/use-variant";
import { Batteries, Calendar, Clock, Music, Rings, Weather, type Sky } from "@/registry/widgets/widgets";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";
const H = (label: string, sky: Sky, value: number) => ({ label, sky, value });
const weather = <Weather city="Lisbon" text="Sunny spells" sky="sun" now={24} high={27} low={16} hours={[H("14", "sun", 24), H("15", "sun", 26), H("16", "cloud", 27), H("17", "cloud", 25), H("18", "rain", 22), H("19", "night", 19)]} days={[{ label: "Fri", sky: "sun", low: 16, high: 27 }, { label: "Sat", sky: "cloud", low: 15, high: 23 }, { label: "Sun", sky: "rain", low: 13, high: 19 }, { label: "Mon", sky: "cloud", low: 12, high: 21 }, { label: "Tue", sky: "sun", low: 14, high: 25 }]} />;
const calendar = <Calendar events={[{ title: "Breakfast with Noor", time: "09:00 to 10:00" }, { title: "Print proofs", time: "13:30 to 14:15", color: "#1f3bff" }, { title: "Swimming", time: "18:00 to 19:00", color: "#0e9f6e" }, { title: "Call Marek", time: "20:15", color: "#ffb21a" }]} />;
const rings = <Rings rings={[{ label: "Move", value: 540, goal: 620, unit: "kcal", color: "#ff375f" }, { label: "Exercise", value: 41, goal: 30, unit: "min", color: "#a6ff00" }, { label: "Stand", value: 8, goal: 12, unit: "hrs", color: "#1eeaef" }]} />;
const batteries = <Batteries devices={[{ name: "Phone", kind: "phone", level: 82 }, { name: "Laptop", kind: "laptop", level: 46, charging: true }, { name: "Watch", kind: "watch", level: 64 }, { name: "Headphones", kind: "headphones", level: 14 }]} />;
const cover = <svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#ffd23f" /><circle cx="62" cy="44" r="26" fill="#e6321b" /><path d="M0 62h100v38H0z" fill="#17171a" /><path d="M16 74h52M32 84h48" stroke="#ffd23f" strokeWidth="4" /></svg>;
const music = <Music title="Last train" artist="The Halden Line" cover={cover} length={214} position={71} defaultPlaying />;
const Box = ({ w, h, children }: { w: number; h: number; children: ReactNode }) => <div style={{ width: `min(${w}px, 100%)`, aspectRatio: `${w} / ${h}`, borderRadius: 30, overflow: "hidden", boxShadow: "0 10px 30px -10px rgb(0 0 0/.3)" }}>{children}</div>;

const VARIANTS = ["default", "wide", "large", "clocks"] as const;
export function WidgetsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const all = [<Clock key="l" city="Lisbon" timeZone="Europe/Lisbon" />, weather, calendar, batteries, rings, music];
  const [w, h] = v === "wide" ? [340, 160] : v === "large" ? [360, 360] : [170, 170];
  const show = v === "large" ? [weather, calendar] : v === "clocks" ? [<Clock key="l" city="Lisbon" timeZone="Europe/Lisbon" />, <Clock key="t" city="Tokyo" timeZone="Asia/Tokyo" paper="#ffffff" ink="#0c0c0e" />, <Clock key="n" city="New York" timeZone="America/New_York" paper="#ffd23f" ink="#0c0c0e" accent="#1f3bff" />, <Clock key="d" city="Delhi" timeZone="Asia/Kolkata" paper="#1f3bff" ink="#ffffff" accent="#ff5a2e" />] : all;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", padding: 24, background: "#dfe3ea", fontFamily: SANS }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(${w}px, 100%), ${w}px))`, gap: 22, justifyContent: "center", maxWidth: v === "large" ? 800 : v === "wide" ? 1100 : v === "clocks" ? 780 : 600, width: "100%", margin: "0 auto" }}>
        {show.map((x, i) => <Box key={i} w={w} h={h}>{x}</Box>)}
      </div>
    </main>
  );
}
