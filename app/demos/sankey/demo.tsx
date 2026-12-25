"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Sankey, type SankeyProps } from "@/registry/sankey/sankey";

const BASE: SankeyProps = {
  nodes: [
    { id: "talk", label: "Conversation", step: 0, color: "#1f3bff" },
    { id: "files", label: "Files", step: 0, color: "#e8421a" },
    { id: "tools", label: "Tools", step: 0, color: "#0b7a50" },
    { id: "big", label: "Large model", step: 1, color: "#26262b" },
    { id: "small", label: "Small model", step: 1, color: "#b37400" },
    { id: "ans", label: "Answers", step: 2, color: "#1f3bff" },
    { id: "think", label: "Thinking", step: 2, color: "#e8421a" },
    { id: "lost", label: "Not used", step: 2, color: "#8b8b93" },
  ],
  links: [
    { from: "talk", to: "big", amount: 42 },
    { from: "talk", to: "small", amount: 18 },
    { from: "files", to: "big", amount: 31 },
    { from: "files", to: "small", amount: 9 },
    { from: "tools", to: "small", amount: 22 },
    { from: "big", to: "ans", amount: 30 },
    { from: "big", to: "think", amount: 34 },
    { from: "big", to: "lost", amount: 9 },
    { from: "small", to: "ans", amount: 36 },
    { from: "small", to: "lost", amount: 13 },
  ],
  format: (v) => `${v}k`,
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "money", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", money: "#ffffff", warm: "#f4ecdc" };

export function SankeyDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: SankeyProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "money" ? { ...BASE, format: (n) => `$${n}` } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Sankey key={v} {...props} />
      </div>
    </main>
  );
}
