"use client";

import { useVariant } from "@/lib/use-variant";
import { Forecast, type ForecastProps } from "@/registry/forecast/forecast";

const BASE: ForecastProps = {
  title: "million words a week",
  past: [
    { value: 2.5, label: "Week 1" },
    { value: 2.7, label: "Week 2" },
    { value: 2.8, label: "Week 3" },
    { value: 3, label: "Week 4" },
    { value: 3.6, label: "Week 5" },
    { value: 4.2, label: "Week 6" },
    { value: 4.7, label: "Week 7" },
    { value: 6, label: "Week 8" },
    { value: 7.4, label: "Week 9" },
  ],
  ahead: [
    { value: 8.1, label: "Week 10" },
    { value: 8.6, label: "Week 11" },
    { value: 9.2, label: "Week 12" },
    { value: 9.5, label: "Week 13" },
    { value: 9.8, label: "Week 14" },
  ],
  marks: [{ at: 3, label: "Writer joins" }],
  limit: 12,
  limitText: "Your plan: 12",
  format: (v) => v.toFixed(1),
};
const VARIANTS = ["default", "dark", "sure", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", sure: "#ffffff", warm: "#f4ecdc" };

export function ForecastDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: ForecastProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "sure" ? { ...BASE, doubt: 0.025 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Forecast key={v} {...props} />
      </div>
    </main>
  );
}
