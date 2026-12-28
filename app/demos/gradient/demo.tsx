"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Gradient, type GradientProps, type GradientValue } from "@/registry/gradient/gradient";

function Kept(p: Partial<GradientProps>) { const [v, setV] = useState<GradientValue>({ angle: 125, stops: [{ at: 0, color: "#ff3d2e" }, { at: 48, color: "#ffb03a" }, { at: 100, color: "#2f49ff" }] }); return <Gradient {...p} value={v} onChange={setV} />; }

const VARIANTS = ["default", "dark", "low", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","low":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, low: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function GradientDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={560}><Kept key={v} height={v === "low" ? 140 : undefined} {...LOOK[v]} /></Stage>;
}
