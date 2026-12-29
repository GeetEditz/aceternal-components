"use client";

import { useState } from "react";
import { STILLS } from "@/lib/demo-stills";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Fan, type FanAction, type FanProps } from "@/registry/fan/fan";

/* eslint-disable @next/next/no-img-element */
const Shot = ({ n }: { n: number }) => <img src={STILLS[n]!.src} alt={STILLS[n]!.title} draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />;const st = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const DO: FanAction[] = [
  { id: "Saved", label: "Save", icon: <svg viewBox="0 0 24 24" {...st}><path d="M9 3h6l-1 7 4 4H6l4-4zM12 14v7" /></svg> },
  { id: "Liked", label: "Like", icon: <svg viewBox="0 0 24 24" {...st}><path d="M12 20S3.500 15 3.500 8.900A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8.500 1.900C20.500 15 12 20 12 20z" /></svg> },
  { id: "Sent", label: "Send", icon: <svg viewBox="0 0 24 24" {...st}><path d="M12 15V4M7.500 8L12 3.500 16.500 8M5 13v7h14v-7" /></svg> },
  { id: "Hidden", label: "Hide", icon: <svg viewBox="0 0 24 24" {...st}><path d="M4 4l16 16M9.500 5.500A10 10 0 0 1 21.500 12a14 14 0 0 1-2.500 3.300M6 7.500A13 13 0 0 0 2.500 12 10.500 10.500 0 0 0 15 18" /></svg> },
];

function Kept(p: Partial<FanProps>) {
  const [did, setDid] = useState<Record<number, string>>({});
  return <div style={{ columns: "220px 3", columnGap: 16 }}>{[7, 12, 9, 3, 14, 10].map((n, i) => <div key={n} style={{ breakInside: "avoid", marginBottom: 16 }}><Fan {...p} actions={p.actions ?? DO} label={STILLS[n]!.title} onPick={(id) => setDid({ ...did, [n]: id })}><div style={{ height: [300, 210, 250, 240, 320, 220][i], borderRadius: 20, overflow: "hidden" }}><Shot n={n} /></div><span style={{ display: "flex", justifyContent: "space-between", padding: "10px 4px 4px", fontWeight: 600 }}>{STILLS[n]!.title}<span style={{ color: "#e0002d" }}>{did[n]}</span></span></Fan></div>)}</div>;
}

const VARIANTS = ["default", "dark", "three", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","three":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#ff2f55" }, three: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function FanDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={820}><Kept key={v} actions={v === "three" ? DO.slice(0, 3) : undefined} {...LOOK[v]} /></Stage>;
}
