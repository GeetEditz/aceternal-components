"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Equalizer, type EqualizerProps } from "@/registry/equalizer/equalizer";

function Kept({ start, ...p }: { start: number[] } & Partial<EqualizerProps>) {
  const [bands, setBands] = useState(start);
  const [on, setOn] = useState(true);
  return <Equalizer {...p} value={bands} onChange={setBands} on={on} onToggle={setOn} />;
}

const THREE = {
  start: [5, -2, 3],
  bands: ["Low", "Middle", "High"],
  presets: [
    { name: "Flat", value: [0, 0, 0] },
    { name: "Warm", value: [6, 1, -3] },
    { name: "Clear", value: [-2, 3, 6] },
  ],
};

const VARIANTS = ["default", "dark", "three", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","three":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#3ddc84" }, three: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function EqualizerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={620}><Kept key={v} {...(v === "three" ? THREE : { start: [5, 3, -2, -2, 1, 3] })} {...LOOK[v]} /></Stage>;
}
