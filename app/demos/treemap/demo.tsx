"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Treemap, type TreemapProps } from "@/registry/treemap/treemap";

const BASE: TreemapProps = {
  tiles: [
    {
      id: "app",
      label: "app",
      size: 48,
      color: "#1f3bff",
      children: [
        { id: "a1", label: "checkout", size: 21 },
        { id: "a2", label: "account", size: 13 },
        { id: "a3", label: "search", size: 9 },
        { id: "a4", label: "help", size: 5 },
      ],
    },
    {
      id: "ui",
      label: "components",
      size: 34,
      color: "#e8421a",
      children: [
        { id: "u1", label: "table", size: 14 },
        { id: "u2", label: "calendar", size: 11 },
        { id: "u3", label: "menu", size: 6 },
        { id: "u4", label: "button", size: 3 },
      ],
    },
    { id: "lib", label: "lib", size: 19, color: "#0b7a50" },
    { id: "test", label: "tests", size: 15, color: "#b37400" },
    { id: "doc", label: "docs", size: 8, color: "#26262b" },
    { id: "cfg", label: "config", size: 4, color: "#6b4fd8" },
  ],
  label: "All files",
  format: (v) => `${v}k lines`,
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "square", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", square: "#ffffff", warm: "#f4ecdc" };

export function TreemapDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: TreemapProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "square" ? { ...BASE, ratio: 1.2 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Treemap key={v} {...props} />
      </div>
    </main>
  );
}
