"use client";

import { useState } from "react";
import { ART } from "@/lib/demo-covers";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { CoverFlow, type Cover, type CoverFlowProps } from "@/registry/coverflow/coverflow";

const COVERS: Cover[] = [["coast", "Low Tide", "Harbour Four"], ["rooms", "Rooms", "Ina Vale"], ["night", "Late Bus", "The Lamps"], ["paper", "Cut Paper", "Otto Field"], ["wave", "Green Radio", "Marlo"], ["sun", "Noon", "Harbour Four"], ["steps", "Upstairs", "Kit and Rosa"], ["dots", "Small Rain", "Ina Vale"], ["door", "Leave a Light", "The Lamps"]].map(([id, title, note]) => ({ id: id!, title: title!, note, cover: ART[id!] }));
function Kept(p: Partial<CoverFlowProps>) {
  const [value, setValue] = useState(p.items ? 1 : 3);
  return <CoverFlow {...p} items={p.items ?? COVERS} value={value} onChange={setValue} />;
}

const VARIANTS = ["default", "dark", "few", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","few":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, few: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function CoverFlowDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={960}><Kept key={v} items={v === "few" ? COVERS.slice(4, 7) : undefined} {...LOOK[v]} /></Stage>;
}
