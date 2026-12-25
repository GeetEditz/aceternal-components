"use client";

import { useVariant } from "@/lib/use-variant";
import { TimeWindow, type TimeWindowProps } from "@/registry/timewindow/timewindow";

const BASE: TimeWindowProps = {
  defaultValue: [540, 660],
  now: 585,
  name: "Backup",
};
const VARIANTS = ["default", "dark", "day", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", day: "#ffffff", warm: "#f4ecdc" };

export function TimeWindowDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: TimeWindowProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "day" ? { ...BASE, from: 0, to: 1440, step: 30, defaultValue: [60, 480], now: 150, name: "Night work" } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <TimeWindow key={v} {...props} />
      </div>
    </main>
  );
}
