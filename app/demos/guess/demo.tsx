"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Guess } from "@/registry/guess/guess";

const VARIANTS = ["default", "dark", "long", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","long":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, long: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function GuessDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={520}><Guess key={v} answer={v === "long" ? "garden" : "plant"} {...LOOK[v]} /></Stage>;
}
