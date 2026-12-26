"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { MoodSlider } from "@/registry/moodslider/moodslider";



const VARIANTS = ["default", "dark", "own", "warm"] as const;
const PAGE = {"default":"#7a2bd0","dark":"#0b0b0d","own":"#ffd0dc","warm":"#d9cdb4"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#232328" }, own: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function MoodSliderDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={440}><MoodSlider key={v} question={v === "own" ? "Shall we do this again?" : "How was the food?"} average={71} colors={v === "own" ? ["#9b8cff", "#ff8fc7", "#ff5a8a"] : undefined} {...LOOK[v]} /></Stage>;
}
