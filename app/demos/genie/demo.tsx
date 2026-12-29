"use client";

import { useState } from "react";
import { STILLS } from "@/lib/demo-stills";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Genie, type GenieProps, type GenieWindow } from "@/registry/genie/genie";

/* eslint-disable @next/next/no-img-element */
const Shot = ({ n }: { n: number }) => <img src={STILLS[n]!.src} alt={STILLS[n]!.title} draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />;
const Note = ({ title, lines }: { title: string; lines: string[] }) => <div style={{ padding: "18px 22px", fontSize: 17, lineHeight: 1.5 }}><b style={{ display: "block", fontSize: 25, letterSpacing: "-.04em", marginBottom: 8 }}>{title}</b>{lines.map((l) => <span key={l} style={{ display: "block", padding: "7px 0", borderTop: "1px solid #8888883d" }}>{l}</span>)}</div>;
const Glyph = ({ bg, d }: { bg: string; d: string }) => <svg viewBox="0 0 58 58" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect width="58" height="58" fill={bg} stroke="none" /><path d={d} /></svg>;
const Covers = () => <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, padding: 14 }}>{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} style={{ aspectRatio: "1", borderRadius: 10, overflow: "hidden" }}><Shot n={i} /></div>)}</div>;const WINS: GenieWindow[] = [
  { id: "photo", title: "Low Tide", at: [0.05, 0.06, 0.5, 0.64], icon: <Shot n={0} />, content: <Shot n={0} /> },
  { id: "notes", title: "Notes", at: [0.47, 0.12, 0.31, 0.6], icon: <Glyph bg="#f2a900" d="M18 20h22M18 29h22M18 38h13" />, content: <Note title="Before Friday" lines={["Call the framer", "Two tickets to Hamburg", "Return the blue lamp", "Birthday card for Mina"]} /> },
  { id: "album", title: "Posters", at: [0.58, 0.05, 0.38, 0.62], icon: <Glyph bg="#1f7a4d" d="M17 17h9v9h-9zM32 17h9v9h-9zM17 32h9v9h-9zM32 32h9v9h-9z" />, content: <Covers /> },
];

function Kept(p: Partial<GenieProps>) { const [v, setV] = useState(p.height === 420 ? ["album"] : ["photo", "notes"]); return <Genie {...p} windows={WINS} value={v} onChange={setV} />; }

const BACK = { default: undefined, dark: "#23233a", one: "#f0b7c4", warm: "#b9c7a3" };

const VARIANTS = ["default", "dark", "one", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","one":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, one: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function GenieDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={1000}><Kept key={v} height={v === "one" ? 420 : undefined} background={BACK[v]} {...LOOK[v]} /></Stage>;
}
