"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Climb } from "@/registry/climb/climb";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const ROUTE = range(150).map((i) => { const t = i / 149, a = t * Math.PI * 1.72 - 2.5; return { x: +(50 + Math.cos(a) * (35 + 5 * Math.sin(t * 13))).toFixed(3), y: +(31 + Math.sin(a) * (20 + 3.5 * Math.sin(t * 11 + 1))).toFixed(3), h: Math.round(210 + 380 * Math.exp(-((t - 0.36) ** 2) / 0.016) + 260 * Math.exp(-((t - 0.71) ** 2) / 0.006) + 26 * Math.sin(t * 28) + 60 * t) }; });
const land = (ground: string, water: string, hill: string, top: string, road: string) => (
  <>
    <rect width="100" height="60" fill={ground} />
    <path d="M0 44c14-6 22 4 34 1s18-13 32-9 20 12 34 6v18H0z" fill={water} />
    <path d="M8 6c10-4 24-2 26 8s-10 14-20 12S-2 10 8 6zM66 4c12-5 26 0 28 9s-10 11-20 9S55 9 66 4z" fill={hill} />
    <path d="M14 11c6-2 13-1 14 4s-6 7-11 6-9-8-3-10zM72 9c7-2 14 0 15 4s-6 6-11 5-10-7-4-9z" fill={top} />
    <path d="M0 27c22 4 30-6 52-3s30 6 48-2M45 0c2 16-6 22-3 34s8 14 5 26" fill="none" stroke={road} strokeWidth="1.3" />
  </>
);
const DAY = land("#dcebcf", "#9fd3e8", "#bcd9a4", "#a3c98a", "#ffffff");
const NIGHT = land("#26302c", "#1b3a52", "#2f4036", "#3a5143", "#46524c");


const VARIANTS = ["default", "dark", "plain", "warm"] as const;
const PAGE = {"default":"#e4e4e9","dark":"#2a2a2f","plain":"#e4e4e9","warm":"#d9cdb4"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#ff7a45" }, plain: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#a8320c" } };

export function ClimbDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={680}><Climb key={v} points={ROUTE} km={42.6} map={v === "plain" ? undefined : v === "dark" ? NIGHT : DAY} {...LOOK[v]} /></Stage>;
}
