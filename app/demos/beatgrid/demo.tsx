"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { BeatGrid, type BeatGridProps, type BeatTrack } from "@/registry/beatgrid/beatgrid";

const beat = (...r: string[]) => r.map((l) => [...l].map((c) => c === "x"));
const BEATS = [
  { name: "House", bpm: 122, value: beat("x...x...x...x...", "................", "....x.......x...", "..x...x...x...x.", "................", "...x......x.....") },
  { name: "Hip hop", bpm: 88, value: beat("x......x..x.....", "....x.......x..x", "................", "x.x.x.x.x.x.x.x.", "..............x.", "................") },
  { name: "Rock", bpm: 108, value: beat("x.....x.x.......", "....x.......x...", "................", "x.x.x.x.x.x.x.x.", ".............xx.", "................") },
];

const THREE: BeatTrack[] = [{ id: "k", name: "Kick", sound: "kick", color: "#e5273a" }, { id: "s", name: "Snare", sound: "snare", color: "#ff7a00" }, { id: "h", name: "Hat", sound: "hat", color: "#1f6bff" }];
function Kept({ three, ...p }: Partial<BeatGridProps> & { three?: boolean }) {
  const [v, setV] = useState(three ? [0, 1, 3].map((i) => BEATS[2]!.value[i]!) : BEATS[0]!.value);
  const [bpm, setBpm] = useState(three ? 108 : 122);
  return <BeatGrid {...p} tracks={three ? THREE : undefined} presets={three ? undefined : BEATS} value={v} onChange={setV} bpm={bpm} onBpm={setBpm} />;
}

const VARIANTS = ["default", "dark", "three", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","three":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, three: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function BeatGridDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={860}><Kept key={v} three={v === "three"} {...LOOK[v]} /></Stage>;
}
