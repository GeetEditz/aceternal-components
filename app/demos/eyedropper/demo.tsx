"use client";

import { useState } from "react";
import { STILLS } from "@/lib/demo-stills";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Eyedropper, type EyedropperProps } from "@/registry/eyedropper/eyedropper";

function Kept(p: Partial<EyedropperProps>) { const [v, setV] = useState<string[]>(p.ratio ? [] : ["#f3d08c", "#d9a75e", "#5a6b7c"]); return <Eyedropper {...p} src={STILLS[p.ratio ? 10 : 0]!.src} alt="Low Tide" value={v} onChange={setV} />; }

const VARIANTS = ["default", "dark", "empty", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","empty":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, empty: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function EyedropperDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={760}><Kept key={v} ratio={v === "empty" ? 2 : undefined} {...LOOK[v]} /></Stage>;
}
