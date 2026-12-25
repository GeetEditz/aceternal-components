"use client";

import { useState, type ReactNode } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Controls, type ControlsProps, type ControlSlider } from "@/registry/controls/controls";

const line = (d: string, more?: ReactNode) => <svg viewBox="0 0 26 26" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} />{more}</svg>;
const full = (d: string) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={d} /></svg>;
const HEAT: ControlSlider = { id: "sound", label: "Heating", icon: (n) => <b style={{ fontSize: 21, letterSpacing: "-.03em" }}>{Math.round(12 + n * 14)}°</b> };
function Kept({ own, ...look }: { own: boolean } & Partial<ControlsProps>) {
  const [v, set] = useState<Record<string, boolean | number>>({ wifi: true, plane: false, torch: false, quiet: true, light: 0.62, sound: 0.35 });
  return <Controls {...look} value={v} onChange={set} switches={[
    { id: "plane", label: "Flight", color: "#c04a00", icon: full("M22 16.500v-2l-8.500-5V3.800a1.500 1.500 0 0 0-3 0v5.700L2 14.500v2l8.500-2.500v5L8 20.700V22l4-1 4 1v-1.300L13.500 19v-5z") },
    { id: "wifi", label: "Wi-Fi", color: "#1f3bff", icon: line("M3 10.500a14.500 14.500 0 0 1 20 0M6.700 14.600a9.300 9.300 0 0 1 12.600 0M10.200 18.500a4.300 4.300 0 0 1 5.600 0", <circle cx="13" cy="21.500" r="1" />) },
    { id: "quiet", label: "Quiet", color: "#6b4fd8", icon: full("M20.500 14.700A9 9 0 0 1 9.300 3.500a9 9 0 1 0 11.200 11.200z") },
    { id: "torch", label: "Torch", color: "#8a6100", icon: full("M7 2h10v3H7zM7 6.500h10L15 11v11H9V11z") },
  ]} sliders={[{ id: "light", label: "Brightness", icon: "light" }, own ? HEAT : { id: "sound", label: "Volume", icon: "sound" }]} />;
}

const VARIANTS = ["default", "dark", "own", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","own":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, own: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function ControlsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={440}><Kept key={v} own={v === "own"} {...LOOK[v]} /></Stage>;
}
