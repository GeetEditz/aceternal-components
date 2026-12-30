"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { StampCard, type StampCardProps } from "@/registry/stampcard/stampcard";

const LOOK: Record<string, Partial<StampCardProps>> = {
  default: {},
  dark: { paper: "#24201d", ink: "#fbeee0", stamp: "#ff8a5c" },
  bread: { total: 6, defaultCount: 3, title: "Rye & Co.", stamp: "#1f4fd8", paper: "#f3f6ff", ink: "#101a3a", back: <>The next loaf<br />is yours.</>, mark: <path d="M22 58c-8-14 2-30 28-30s36 16 28 30v16H22zM40 34l-6 14M54 32l-6 14M68 34l-6 14" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /> },
  warm: { paper: "#fffdf7", stamp: "#0b6b45", ink: "#1b2a20" },
};

const VARIANTS = ["default", "dark", "bread", "warm"] as const;
const PAGE = { default: "#2f7a4f", dark: "#121214", bread: "#b9ccff", warm: "#f0b88f" };

export function StampCardDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={560}><StampCard key={v} defaultCount={6} title="Corner Coffee" back={<>This one is<br />on us.</>} {...LOOK[v]} /></Stage>;
}
