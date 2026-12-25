"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { LoadPlanner, type LoadPlannerProps } from "@/registry/loadplanner/loadplanner";

const BASE: LoadPlannerProps = {
  runs: [
    { id: "1", label: "Inbox", color: "#1f3bff", start: 8, hours: 4, load: 40 },
    { id: "2", label: "Research", color: "#6b4fd8", start: 10, hours: 5, load: 55 },
    { id: "3", label: "Reports", color: "#0b7a50", start: 11, hours: 3, load: 45 },
    { id: "4", label: "Backup", color: "#e8431a", start: 12, hours: 4, load: 35 },
  ],
  limit: 100,
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "high", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", high: "#ffffff", warm: "#f4ecdc" };

export function LoadPlannerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: LoadPlannerProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "high" ? { ...BASE, limit: 150 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <LoadPlanner key={v} {...props} />
      </div>
    </main>
  );
}
