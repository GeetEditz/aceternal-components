"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { YearGrid, type YearDay } from "@/registry/yeargrid/yeargrid";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const YEAR: YearDay[] = range(364).map((i) => { const d = new Date(Date.UTC(2025, 11, 29) + i * 864e5), wd = d.getUTCDay(), a = ((i * 7919) % 101) / 101, wave = 0.55 + 0.45 * Math.sin(i / 26), away = i > 206 && i < 222; return { date: d.toISOString().slice(0, 10), value: away || a < 0.16 ? 0 : Math.round((wd === 0 || wd === 6 ? 2 : 9) * wave * (0.4 + a)) }; });


const VARIANTS = ["default", "dark", "sunday", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","sunday":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#3ddc84" }, sunday: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function YearGridDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={980}><YearGrid key={v} days={YEAR} noun={["page", "pages"]} label="Pages read" weekStart={v === "sunday" ? 0 : 1} {...LOOK[v]} /></Stage>;
}
