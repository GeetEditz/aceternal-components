"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Bedtime, type BedtimeProps } from "@/registry/bedtime/bedtime";

function Kept(p: Partial<BedtimeProps>) { const [v, setV] = useState({ start: 23 * 60, end: 7 * 60 + 15 }); return <Bedtime {...p} value={v} onChange={setV} />; }

const VARIANTS = ["default", "dark", "goal", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","goal":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#7a6bff", short: "#ff8a4c" }, goal: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b5d3b" } };

export function BedtimeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={400}><Kept key={v} goal={v === "goal" ? 540 : undefined} {...LOOK[v]} /></Stage>;
}
