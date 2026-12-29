"use client";

import { useVariant } from "@/lib/use-variant";
import { Overpass } from "@/registry/overpass/overpass";
import { DemoMain } from "@/lib/demo-tile";

const WORDS = ["MADE WITH CARE", "OPEN ALL SUMMER"];

const VARIANTS = ["default", "dark", "flat", "warm"] as const;
const PAGE = {"default":"#f7eee7","dark":"#121214","flat":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { band: "#f4f4f5", ink: "#121214" }, flat: { bend: 0, speed: -60 }, warm: { band: "#0b5d3b", ink: "#f4ecdc" } };

export function OverpassDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <DemoMain style={{ minHeight: "100vh", background: PAGE[v], fontFamily: "var(--font-geist-sans), system-ui, sans-serif", display: "grid", alignContent: "center", overflow: "hidden" }}><Overpass key={v} items={WORDS} {...LOOK[v]} /></DemoMain>;
}
