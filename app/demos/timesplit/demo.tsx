"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { TimeSplit, type TimeSplitProps } from "@/registry/timesplit/timesplit";

const BASE: TimeSplitProps = {
  parts: [
    { id: "a", label: "Working", minutes: 1496, color: "#1f3bff" },
    { id: "b", label: "Using tools", minutes: 384, color: "#6b4fd8" },
    { id: "c", label: "Waiting for you", minutes: 641, color: "#e8431a" },
    { id: "d", label: "Doing nothing", minutes: 219, color: "#b9b9c2" },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "few", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", few: "#ffffff", warm: "#f4ecdc" };

export function TimeSplitDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: TimeSplitProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "few" ? { ...BASE, ticks: 36 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <TimeSplit key={v} {...props} />
      </div>
    </main>
  );
}
