"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { ToolDots, type ToolDotsProps } from "@/registry/tooldots/tooldots";

const BASE: ToolDotsProps = {
  days: ["3 May", "4 May", "5 May", "6 May", "7 May", "8 May", "9 May", "10 May", "11 May", "12 May", "13 May", "14 May", "15 May", "16 May"],
  tools: [
    { id: "a", label: "Search", color: "#1f3bff", days: [18, 52, 27, 50, 35, 0, 0, 39, 47, 32, 51, 23, 0, 0] },
    { id: "b", label: "Mail", color: "#e8431a", days: [23, 12, 20, 26, 21, 0, 0, 26, 18, 14, 24, 25, 0, 0] },
    { id: "c", label: "Files", color: "#0b7a50", days: [35, 19, 28, 38, 29, 0, 0, 35, 19, 28, 38, 28, 0, 0] },
    { id: "d", label: "Code", color: "#6b4fd8", days: [10, 10, 10, 9, 9, 0, 0, 7, 7, 6, 6, 7, 0, 0] },
    { id: "e", label: "Maps", color: "#a86800", days: [4, 8, 8, 3, 8, 0, 0, 8, 7, 5, 9, 6, 0, 0] },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "calls", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", calls: "#ffffff", warm: "#f4ecdc" };

export function ToolDotsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: ToolDotsProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "calls" ? { ...BASE, unit: "calls" } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <ToolDots key={v} {...props} />
      </div>
    </main>
  );
}
