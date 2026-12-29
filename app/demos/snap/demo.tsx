"use client";

import { useState } from "react";
import { STILLS } from "@/lib/demo-stills";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Snap, type SnapPlace, type SnapProps, type SnapRect, type SnapWindow } from "@/registry/snap/snap";

/* eslint-disable @next/next/no-img-element */
const Shot = ({ n }: { n: number }) => <img src={STILLS[n]!.src} alt={STILLS[n]!.title} draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />;
const Note = ({ title, lines }: { title: string; lines: string[] }) => <div style={{ padding: "18px 22px", fontSize: 17, lineHeight: 1.5 }}><b style={{ display: "block", fontSize: 25, letterSpacing: "-.04em", marginBottom: 8 }}>{title}</b>{lines.map((l) => <span key={l} style={{ display: "block", padding: "7px 0", borderTop: "1px solid #8888883d" }}>{l}</span>)}</div>;
const Covers = () => <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, padding: 14 }}>{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} style={{ aspectRatio: "1", borderRadius: 10, overflow: "hidden" }}><Shot n={i} /></div>)}</div>;const WINS: SnapWindow[] = [
  { id: "photo", title: "Low Tide", content: <Shot n={0} /> },
  { id: "notes", title: "Notes", content: <Note title="Before Friday" lines={["Call the framer", "Two tickets to Hamburg", "Return the blue lamp", "Birthday card for Mina"]} /> },
  { id: "album", title: "Posters", content: <Covers /> },
];
const PLACES: SnapPlace[] = [{ id: "photo", at: [0.05, 0.08, 0.44, 0.56] }, { id: "notes", at: [0.34, 0.3, 0.32, 0.58] }, { id: "album", at: [0.58, 0.1, 0.36, 0.6] }];

const SET: SnapPlace[] = [{ id: "photo", at: [0, 0, 0.64, 1], free: PLACES[0]!.at }, { id: "notes", at: [0.64, 0.5, 0.36, 0.5], free: PLACES[1]!.at }, { id: "album", at: [0.64, 0, 0.36, 0.5], free: PLACES[2]!.at }];
const MAIN: SnapRect[][] = [[[0, 0, 0.64, 1], [0.64, 0, 0.36, 0.5], [0.64, 0.5, 0.36, 0.5]]];
function Kept(p: Partial<SnapProps>) { const [v, setV] = useState(p.layouts ? SET : PLACES); return <Snap {...p} windows={WINS} value={v} onChange={setV} />; }

const BACK = { default: undefined, dark: "#2b2b45", set: "#1d6b52", warm: "#8a5a3c" };

const VARIANTS = ["default", "dark", "set", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","set":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, set: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function SnapDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={1000}><Kept key={v} layouts={v === "set" ? MAIN : undefined} background={BACK[v]} {...LOOK[v]} /></Stage>;
}
