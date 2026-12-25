"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { UsageMeter, type UsageMeterProps } from "@/registry/usagemeter/usagemeter";

const BASE: UsageMeterProps = {
  plan: "Studio plan",
  note: "Starts again in 9 days",
  periods: [
    {
      id: "a",
      label: "This month",
      total: 10000,
      parts: [
        { id: "1", label: "Chat", amount: 3120, color: "#1f3bff" },
        { id: "2", label: "Pictures", amount: 1240, color: "#e8431a" },
        { id: "3", label: "Search", amount: 860, color: "#0b7a50" },
      ],
      days: [90, 336, 249, 233, 342, 110, 329, 264, 216, 346, 129, 321, 278, 199, 349, 148, 311, 291, 181, 350, 167],
    },
    {
      id: "b",
      label: "Last month",
      total: 10000,
      parts: [
        { id: "1", label: "Chat", amount: 5240, color: "#1f3bff" },
        { id: "2", label: "Pictures", amount: 2410, color: "#e8431a" },
        { id: "3", label: "Search", amount: 1680, color: "#0b7a50" },
      ],
      days: [
        398, 366, 266, 444, 147, 430, 313, 326, 423, 164, 447, 251, 377, 388, 233, 449, 183, 415, 341, 297, 436, 128, 440, 283, 353, 407, 199, 450,
        217, 398,
      ],
    },
  ],
  limits: [{ id: "a", label: "seats", used: 9, of: 10 }, { id: "b", label: "stored", used: 3, of: 5, unit: "GB" }],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "unit", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", unit: "#ffffff", warm: "#f4ecdc" };

export function UsageMeterDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: UsageMeterProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "unit" ? { ...BASE, unit: "minutes" } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <UsageMeter key={v} {...props} />
      </div>
    </main>
  );
}
