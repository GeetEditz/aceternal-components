"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Sums, type SumsProps } from "@/registry/sums/sums";

const TRIP = `# Three nights in Porto
Flights: 2 × 189 €
Hotel: 3 nights × 112 €
Train to the airport 24.50 €
Dinner = 45 € × 3
total

Tip for dinner: 10% of dinner
Per person: total / 2

# On the way
Walk along the river 7.5 km in miles
Bus 2 h 40 min + 35 min`;

const BIKE = `Frame 640 €
Wheels 2 × 119 €
Tyres 2 × 34.50 €
Brakes 96 €
total

With tax: total + 19%
Weight: 1.4 kg + 1.8 kg + 620 g`;
function Kept(p: Partial<SumsProps>) { const [v, setV] = useState(p.label ? BIKE : TRIP); return <Sums {...p} value={v} onChange={setV} />; }

const VARIANTS = ["default", "dark", "bike", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","bike":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#7c9bff" }, bike: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function SumsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={680}><Kept key={v} label={v === "bike" ? "A bicycle" : undefined} {...LOOK[v]} /></Stage>;
}
