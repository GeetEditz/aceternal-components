"use client";

import { useVariant } from "@/lib/use-variant";
import { Latency, type LatencyProps } from "@/registry/latency/latency";

const BASE: LatencyProps = {
  hours: [
    { label: "00:00", low: 0.7, high: 1.33 },
    { label: "01:00", low: 0.7, high: 2.31 },
    { label: "02:00", low: 0.71, high: 2.47 },
    { label: "03:00", low: 0.72, high: 1.68 },
    { label: "04:00", low: 0.74, high: 2.2 },
    { label: "05:00", low: 0.78, high: 2.82 },
    { label: "06:00", low: 0.86, high: 2.38 },
    { label: "07:00", low: 0.96, high: 2.51 },
    { label: "08:00", low: 1.08, high: 3.84 },
    { label: "09:00", low: 1.17, high: 3.64 },
    { label: "10:00", low: 1.21, high: 2.63 },
    { label: "11:00", low: 1.21, high: 4.15 },
    { label: "12:00", low: 1.19, high: 4.04 },
    { label: "13:00", low: 1.22, high: 2.54 },
    { label: "14:00", low: 1.31, high: 4.16 },
    { label: "15:00", low: 1.41, high: 5.01 },
    { label: "16:00", low: 1.44, high: 3.62 },
    { label: "17:00", low: 1.34, high: 3.81 },
    { label: "18:00", low: 1.15, high: 4.15 },
    { label: "19:00", low: 0.96, high: 2.8 },
    { label: "20:00", low: 0.82, high: 1.99 },
    { label: "21:00", low: 0.74, high: 2.62 },
    { label: "22:00", low: 0.71, high: 2.31 },
    { label: "23:00", low: 0.7, high: 1.4 },
  ],
  defaultLimit: 3.2,
};
const VARIANTS = ["default", "dark", "strict", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", strict: "#ffffff", warm: "#f4ecdc" };

export function LatencyDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: LatencyProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "strict" ? { ...BASE, defaultLimit: 1.6 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Latency key={v} {...props} />
      </div>
    </main>
  );
}
