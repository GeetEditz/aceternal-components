"use client";

import { type ReactNode } from "react";
import { Antonio } from "next/font/google";
import { useVariant } from "@/lib/use-variant";
import { Trail, type TrailStop } from "@/registry/trail/trail";

const narrow = Antonio({ subsets: ["latin"], weight: "700" });
const I = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 100 100" fill="none" stroke="#120b08" strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
const O = "var(--trl-a)", P = "color-mix(in srgb,var(--trl-a) 27%,#fff)", K = "#120b08";
const STOPS: TrailStop[] = [
  { title: ["Garden", "plans"], note: "We walk the ground with you and draw what it could be.", icon: <I><path d="M10 26l24-8 32 9 24-8v56l-24 8-32-9-24 8z" fill={P} /><path d="M34 18v56M66 27v56" /><path d="M18 60c10-16 22 4 30-10s16-6 22-14" stroke={O} strokeWidth="5" strokeDasharray="1 9" /><path d="M20 36l8 8m0-8l-8 8" stroke={K} /><g transform="rotate(35 72 40)"><path d="M65 4h14v46l-7 14-7-14z" fill={O} /><path d="M65 50h14M65 13h14" /><path d="M69.500 57l2.500 6 2.500-6z" fill={K} /></g></I> },
  { title: ["Rare", "seeds"], note: "Four hundred old kinds, dried and packed by hand.", icon: <I><g transform="rotate(-9 50 50)"><path d="M22 14l6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5v82H22z" fill={O} /><path d="M22 28h54" /><circle cx="49" cy="58" r="20" fill={P} /><path d="M49 74V54" /><path d="M49 62c-12 1-14-8-14-13 9 0 14 5 14 13zM49 55c0-9 6-14 14-13 0 8-5 14-14 13z" fill={O} /></g><path d="M80 80q6-6 10 0-4 8-10 0zM84 64q6-4 8 2-6 6-8-2z" fill={K} /></I> },
  { title: ["Glass", "houses"], note: "Built to measure, warm in March, open in July.", icon: <I><path d="M8 48L36 18l28 30v40H8z" fill={P} /><path d="M36 18l30-8 28 26v42l-30 10V48z" fill={O} /><path d="M8 48h56l30-12M22 34v54M50 34v54M8 68h56l30-9M79 24v58" /><path d="M29 88V62h14v26z" fill={K} /><path d="M14 58l5-6" stroke="#fff" /></I> },
  { title: ["Pruning"], note: "We climb, look and cut only what has to go.", icon: <I><path d="M44 94c4-14 3-24 2-38h10c-1 14 0 24 6 38z" fill={P} /><path d="M50 64c-14 6-28 0-30-12C6 46 10 28 24 28 26 10 48 4 58 14c14-6 28 6 25 19 12 6 8 24-6 24-4 10-18 12-27 7z" fill={O} /><path d="M32 42q4 6 11 3M56 26q8-1 10 6M60 50q6 1 9-4" /><path d="M8 94h84" /></I> },
  { title: ["Water", "works"], note: "Ponds, rills and a tap where you need it.", icon: <I><path d="M8 34h34c20 0 34 8 34 28v4H56v-4c0-6-6-8-14-8H8z" fill={O} /><path d="M8 28v32" strokeWidth="7" /><path d="M36 34V20M22 18h28" strokeWidth="7" /><path d="M52 66h28" strokeWidth="6" /><path d="M66 74c6 8 9 12 9 16a9 9 0 0 1-18 0c0-4 3-8 9-16z" fill={P} /><path d="M46 42q14 0 20 10" stroke={P} /></I> },
  { title: ["Night", "lights"], note: "Low, warm and never in your eyes.", icon: <I><path d="M50 4v10" /><path d="M28 32c0-24 44-24 44 0z" fill={K} /><path d="M30 34h40l-5 40H35z" fill={P} /><path d="M50 42c8 9 9 13 9 17a9 9 0 0 1-18 0c0-4 1-8 9-17z" fill={O} /><path d="M28 74h44v10H28z" fill={O} /><path d="M34 92h32" /><path d="M14 40l8 4M12 58h9M86 40l-8 4M88 58h-9" stroke={O} /></I> },
  { title: ["Open", "days"], note: "Every first Saturday. Bring boots and a question.", icon: <I><path d="M24 8h26v44c0 8 6 10 14 11 12 2 22 6 22 18v3H24z" fill={O} /><path d="M20 84h70v9H20z" fill={K} /><path d="M24 20h26" stroke={P} strokeWidth="6" /><path d="M24 28h26M36 42h14M36 52h14" /><path d="M66 22q-1-10 8-10t9 8c0 7-8 7-8 14M75 44v.5" strokeWidth="5" /></I> },
];

const VARIANTS = ["default", "dark", "three", "warm"] as const;
const PAGE = {"default":"#f7eee7","dark":"#1a1310","three":"#f7eee7","warm":"#e6efe0"};
const LOOK = { default: {}, dark: { ink: "#f7eee7", paper: "#1a1310", accent: "#ff6a2b" }, three: {}, warm: { ink: "#0d2a1c", paper: "#e6efe0", accent: "#0b8f4d" } };

export function TrailDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <main style={{ minHeight: "100vh", background: PAGE[v], fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}><Trail key={v} stops={v === "three" ? STOPS.slice(0, 3) : STOPS} label="Our services" title="This is what we grow" font={narrow.style.fontFamily} {...LOOK[v]} /></main>;
}
