"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Reactions, type Reaction, type ReactionsProps } from "@/registry/reactions/reactions";

const full = (d: string) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={d} /></svg>;
const REACT: Reaction[] = [
  { id: "love", label: "Love it", color: "#e0245e", icon: full("M12 21C5 15.500 2 12.300 2 8.300A5.300 5.300 0 0 1 12 5.800a5.300 5.300 0 0 1 10 2.500c0 4-3 7.200-10 12.700z") },
  { id: "star", label: "Great work", color: "#b37400", icon: full("M12 1.800l3.100 6.600 7.100.9-5.200 5 1.300 7.100L12 17.900l-6.300 3.500L7 14.300l-5.200-5 7.100-.9z") },
  { id: "idea", label: "Good idea", color: "#0b7a50", icon: full("M12 1.500a7.500 7.500 0 0 0-4.300 13.600c.8.600 1.300 1.300 1.300 2.200v.200h6v-.200c0-.9.500-1.600 1.300-2.200A7.500 7.500 0 0 0 12 1.500zM9 19h6v1.300A2.300 2.300 0 0 1 12.700 22.600h-1.400A2.300 2.300 0 0 1 9 20.300z") },
  { id: "fast", label: "That was quick", color: "#1f3bff", icon: full("M14 1L3.500 13.600H11L9.500 23 20.500 9.800H13z") },
  { id: "yes", label: "Agreed", color: "#6b4fd8", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 13l5.500 5.500L20 6.500" /></svg> },
];
function Kept(p: Partial<ReactionsProps>) {
  const [value, setValue] = useState<string | null>(null);
  return <Reactions reactions={REACT} counts={{ love: 18, idea: 7, fast: 4 }} {...p} value={value} onChange={setValue} />;
}

const VARIANTS = ["default", "dark", "three", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","three":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, three: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function ReactionsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={440}><><p style={{ margin: "0 0 22px", fontSize: 26, lineHeight: 1.2, letterSpacing: "-.03em", fontWeight: 600 }}>The new timetable is up. Trains now leave every ten minutes, also on Sundays.</p><Kept key={v} {...LOOK[v]} {...(v === "three" ? { reactions: REACT.slice(0, 3), counts: {}, text: "Say something" } : {})} /></></Stage>;
}
