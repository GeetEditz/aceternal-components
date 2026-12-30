"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Amount, type AmountProps } from "@/registry/amount/amount";

const LOOK: Record<string, Partial<AmountProps>> = {
  default: { defaultValue: "24.5" },
  dark: { defaultValue: "180", background: "#1d1d21" },
  euro: { defaultValue: "45", sign: "€", max: 200, tooMuch: "You have €200", background: "#2340f0", done: "Moved to Holiday" },
  warm: { defaultValue: "12", background: "#ffd33d", ink: "#241a00" },
};

const VARIANTS = ["default", "dark", "euro", "warm"] as const;
const PAGE = { default: "#d6f5e3", dark: "#0d0d0f", euro: "#dfe5ff", warm: "#f4ecdc" };

export function AmountDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={440}><Amount key={v} action="Hold to send" done="Sent to Nora" max={5000} style={{ margin: "0 auto" }} {...LOOK[v]}><div style={{ textAlign: "center", fontSize: 18, fontWeight: 650 }}>{v === "euro" ? "To Holiday" : "To Nora"}</div></Amount></Stage>;
}
