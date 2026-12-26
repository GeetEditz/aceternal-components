"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { TenDays, type TenDay } from "@/registry/tendays/tendays";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const HRS = (lo: number, hi: number, k: number) => range(24).map((h) => +(lo + (hi - lo) * Math.max(0, Math.min(1, 0.5 - 0.5 * Math.cos(((h - 4 + (h < 4 ? 24 : 0)) / 24) * 2 * Math.PI) + 0.05 * Math.sin(h * 0.8 + k)))).toFixed(1));
const DAYS: TenDay[] = ([["Today", 14, 23, "part"], ["Tue", 15, 27, "sun"], ["Wed", 17, 30, "sun"], ["Thu", 18, 28, "storm", 70], ["Fri", 13, 19, "rain", 90], ["Sat", 10, 16, "rain", 60], ["Sun", 8, 17, "cloud"], ["Mon", 9, 21, "part"], ["Tue", 12, 24, "sun"], ["Wed", 14, 25, "sun"]] as [string, number, number, TenDay["sky"], number?][]).map(([label, low, high, sky, rain], i) => ({ id: `d${i}`, label, low, high, sky, rain, hours: HRS(low, high, i) }));


const VARIANTS = ["default", "dark", "open", "warm"] as const;
const PAGE = {"default":"#8fc1ff","dark":"#0b0b0d","open":"#8fc1ff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#ffffff", paper: "#1f1f25" }, open: {}, warm: { ink: "#fff3e0", paper: "#8a3a16" } };

export function TenDaysDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={560}><TenDays key={v} days={DAYS} now={19} open={v === "open" ? "d3" : undefined} {...LOOK[v]} /></Stage>;
}
