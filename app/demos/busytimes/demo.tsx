"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { BusyTimes } from "@/registry/busytimes/busytimes";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const shape = (peaks: [number, number, number][], a: number, b: number) => range(24).map((h) => (h < a || h >= b ? 0 : Math.min(100, Math.round(8 + peaks.reduce((s, [m, w, v]) => s + v * Math.exp(-((h - m) ** 2) / (2 * w * w)), 0)))));
const WEEK = [["Mon", "Monday"], ["Tue", "Tuesday"], ["Wed", "Wednesday"], ["Thu", "Thursday"], ["Fri", "Friday"], ["Sat", "Saturday"], ["Sun", "Sunday"]].map(([label, name], i) => ({ id: label!, label: label!, name: name!, hours: i === 0 ? undefined : i > 4 ? shape([[11, 2.4, 82], [16, 2.5, 48]], 8, 19) : shape([[8, 1.1, 58 + i * 5], [13, 1.4, 52], [17, 1.6, 26 + i * 9]], 7, 21) }));


const VARIANTS = ["default", "dark", "usual", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","usual":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#8fa0ff" }, usual: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#7a4a12" } };

export function BusyTimesDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={620}><BusyTimes key={v} days={WEEK} now={v === "usual" ? undefined : { day: "Thu", hour: 13, level: 84 }} {...LOOK[v]} /></Stage>;
}
