"use client";

import { useVariant } from "@/lib/use-variant";
import { Autonomy, type AutonomyProps } from "@/registry/autonomy/autonomy";

const BASE: AutonomyProps = {
  actions: [
    { id: "read", label: "Read files", risk: 0 },
    { id: "draft", label: "Draft replies", risk: 0 },
    { id: "send", label: "Send email", risk: 1 },
    { id: "book", label: "Book meetings", risk: 1 },
    { id: "del", label: "Delete files", risk: 2 },
    { id: "pay", label: "Pay bills", risk: 2, locked: true },
  ],
};
const VARIANTS = ["default", "dark", "free", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", free: "#ffffff", warm: "#f4ecdc" };

export function AutonomyDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: AutonomyProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "free" ? { ...BASE, defaultLevel: 2 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Autonomy key={v} {...props} />
      </div>
    </main>
  );
}
