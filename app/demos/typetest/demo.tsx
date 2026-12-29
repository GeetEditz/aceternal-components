"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { TypeTest, type TypeTestProps } from "@/registry/typetest/typetest";

const TEXTS = ["The ferry left at six and we stood outside for the whole crossing, coats shut, watching the harbour lights go small.", "She kept every ticket in a biscuit tin, and on wet Sundays she would tip them out and tell us where each one had gone."];

function Kept(p: Partial<TypeTestProps>) { const [n, setN] = useState(0); return <TypeTest {...p} text={p.text ?? TEXTS[n % 2]!} onAgain={() => setN(n + 1)} />; }

const VARIANTS = ["default", "dark", "short", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","short":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#ffc53d" }, short: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function TypeTestDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={860}><Kept key={v} text={v === "short" ? "Six small boats, one long rope." : undefined} {...LOOK[v]} /></Stage>;
}
