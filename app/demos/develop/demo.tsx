"use client";

import { useState } from "react";
import { STILLS } from "@/lib/demo-stills";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Develop, type DevelopProps, type Tune } from "@/registry/develop/develop";

/* eslint-disable @next/next/no-img-element */

function Kept(p: Partial<DevelopProps>) { const [v, setV] = useState<Partial<Record<Tune, number>>>({ light: 12 }); return <Develop {...p} value={v} onChange={setV}><img src={STILLS[0]!.src} alt="A pier at sunset" /></Develop>; }

const VARIANTS = ["default", "dark", "two", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","two":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, two: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function DevelopDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={540}><Kept key={v} tunes={v === "two" ? ["light", "colour"] : undefined} {...LOOK[v]} /></Stage>;
}
