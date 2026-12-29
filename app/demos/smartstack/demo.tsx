"use client";

import { useVariant } from "@/lib/use-variant";
import { SmartStack, type StackTile } from "@/registry/smartstack/smartstack";
import { Batteries, Calendar, Clock, Music, Rings, Weather, type Sky } from "@/registry/widgets/widgets";
import { DemoMain } from "@/lib/demo-tile";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";
const H = (label: string, sky: Sky, value: number) => ({ label, sky, value });
const weather = <Weather city="Lisbon" text="Sunny spells" sky="sun" now={24} high={27} low={16} hours={[H("14", "sun", 24), H("15", "sun", 26), H("16", "cloud", 27), H("17", "cloud", 25), H("18", "rain", 22), H("19", "night", 19)]} days={[{ label: "Fri", sky: "sun", low: 16, high: 27 }, { label: "Sat", sky: "cloud", low: 15, high: 23 }, { label: "Sun", sky: "rain", low: 13, high: 19 }, { label: "Mon", sky: "cloud", low: 12, high: 21 }, { label: "Tue", sky: "sun", low: 14, high: 25 }]} />;
const calendar = <Calendar events={[{ title: "Breakfast with Noor", time: "09:00 to 10:00" }, { title: "Print proofs", time: "13:30 to 14:15", color: "#1f3bff" }, { title: "Swimming", time: "18:00 to 19:00", color: "#0e9f6e" }, { title: "Call Marek", time: "20:15", color: "#ffb21a" }]} />;
const rings = <Rings rings={[{ label: "Move", value: 540, goal: 620, unit: "kcal", color: "#ff375f" }, { label: "Exercise", value: 41, goal: 30, unit: "min", color: "#a6ff00" }, { label: "Stand", value: 8, goal: 12, unit: "hrs", color: "#1eeaef" }]} />;
const batteries = <Batteries devices={[{ name: "Phone", kind: "phone", level: 82 }, { name: "Laptop", kind: "laptop", level: 46, charging: true }, { name: "Watch", kind: "watch", level: 64 }, { name: "Headphones", kind: "headphones", level: 14 }]} />;
const cover = <svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#ffd23f" /><circle cx="62" cy="44" r="26" fill="#e6321b" /><path d="M0 62h100v38H0z" fill="#17171a" /><path d="M16 74h52M32 84h48" stroke="#ffd23f" strokeWidth="4" /></svg>;
const music = <Music title="Last train" artist="The Halden Line" cover={cover} length={214} position={71} defaultPlaying />;
const SMALL: StackTile[] = [{ id: "r", label: "Activity", content: rings }, { id: "w", label: "Weather", content: weather }, { id: "c", label: "Calendar", content: calendar }, { id: "k", label: "Clock", content: <Clock city="Lisbon" timeZone="Europe/Lisbon" /> }];
const WIDE: StackTile[] = [{ id: "m", label: "Music", content: music }, { id: "w", label: "Weather", content: weather }, { id: "b", label: "Batteries", content: batteries }, { id: "c", label: "Calendar", content: calendar }];
const say = (id: string, who: string, text: string, bg: string, ink: string): StackTile => ({ id, label: who, content: <div style={{ height: "100%", boxSizing: "border-box", padding: 28, display: "flex", flexDirection: "column", background: bg, color: ink }}><p style={{ margin: 0, fontSize: 27, lineHeight: 1.18, letterSpacing: "-.035em", fontWeight: 600 }}>{text}</p><p style={{ margin: "auto 0 0", fontSize: 16 }}>{who}</p></div> });
const WORDS = [say("1", "Inez, architect", "The lamp came in a box I could fold flat and send back.", "#1f3bff", "#fff"), say("2", "Marek, teacher", "It fell off the desk twice. It does not seem to mind.", "#ff5a2e", "#111"), say("3", "Noor, nurse", "I read by it after every night shift.", "#0a4a36", "#f1ffd2")];

const VARIANTS = ["default", "wide", "dark", "words"] as const;
export function SmartStackDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const [w, h] = v === "wide" ? [402, 190] : v === "words" ? [340, 340] : [210, 210];
  return (
    <DemoMain style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", justifyItems: "center", padding: 40, background: v === "dark" ? "#0c0c0e" : v === "words" ? "#f1f1f3" : "#ffd23f", fontFamily: SANS }}>
      <div style={{ width: `min(${w}px, 100% - 20px)`, aspectRatio: `${w} / ${h}` }}>
        {v === "default" ? <SmartStack label="Small stack" seconds={4} tiles={SMALL} /> : v === "wide" ? <SmartStack label="Wide stack" tiles={WIDE} /> : v === "dark" ? <SmartStack label="Small stack" ink="#ffffff" tiles={SMALL.map((t) => (t.id === "k" || t.id === "r" ? { ...t, content: t.id === "k" ? <Clock city="Lisbon" timeZone="Europe/Lisbon" paper="#ff5a2e" ink="#ffffff" accent="#ff5a2e" /> : music, label: t.id === "k" ? "Clock" : "Music" } : t))} /> : <SmartStack label="What people say" seconds={6} radius={18} tiles={WORDS} />}
      </div>
    </DemoMain>
  );
}
