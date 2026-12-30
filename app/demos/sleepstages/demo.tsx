"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { SleepStages } from "@/registry/sleepstages/sleepstages";

const S = (s: string, m: number) => ({ stage: s, minutes: m });
const NIGHT = [S("awake", 9), S("light", 18), S("deep", 44), S("light", 21), S("rem", 13), S("light", 26), S("deep", 35), S("light", 29), S("awake", 4), S("light", 16), S("rem", 25), S("light", 37), S("deep", 17), S("light", 23), S("rem", 33), S("awake", 7), S("light", 31), S("rem", 41), S("light", 14), S("awake", 6)];
const CARD = { default: "#fff", dark: "#1c1a26", totals: "#fff", warm: "#fffaf0" };

const VARIANTS = ["default", "dark", "totals", "warm"] as const;
const PAGE = { default: "#e6e0ff", dark: "#0e0d14", totals: "#d9f0ff", warm: "#f3dfc4" };

export function SleepStagesDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={920}><div style={{ boxSizing: "border-box", background: CARD[v], borderRadius: 36, padding: "clamp(20px,4vw,40px)" }}><SleepStages key={v} night={NIGHT} title="Asleep, Tuesday" defaultView={v === "totals" ? "totals" : "night"} /></div></Stage>;
}
