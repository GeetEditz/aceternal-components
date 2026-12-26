"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { EaseCurve, type Bezier, type EaseCurveProps } from "@/registry/easecurve/easecurve";

function Kept(p: Partial<EaseCurveProps>) {
  const [curve, setCurve] = useState<Bezier>([0.35, 1.5, 0.5, 1]);
  return <EaseCurve {...p} value={curve} onChange={setCurve} />;
}

const VARIANTS = ["default", "dark", "slow", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","slow":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#8ea2ff" }, slow: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function EaseCurveDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={420}><Kept key={v} duration={v === "slow" ? 2000 : 900} {...LOOK[v]} /></Stage>;
}
