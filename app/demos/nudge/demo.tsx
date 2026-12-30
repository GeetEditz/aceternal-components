"use client";

import { wordmark } from "@/lib/demo-scenes";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Nudge } from "@/registry/nudge/nudge";

const INK = { default: "#1a1a1a", dark: "#f2f2f2", letters: "#ffffff", warm: "#d8331a" };

const VARIANTS = ["default", "dark", "letters", "warm"] as const;
const PAGE = { default: "#ebebeb", dark: "#101012", letters: "#1f3df5", warm: "#ffe9d6" };

export function NudgeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={1500}><div style={{ color: INK[v] }}>{v === "letters" ? <Nudge>Saturday</Nudge> : <Nudge key={v} src={wordmark(INK[v])} cell={v === "warm" ? 60 : undefined}>nudge</Nudge>}</div></Stage>;
}
