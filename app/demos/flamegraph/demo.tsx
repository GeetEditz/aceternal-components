"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { FlameGraph, type FlameGraphProps } from "@/registry/flamegraph/flamegraph";

const BASE: FlameGraphProps = {
  root: {
    id: "all",
    label: "Plan the trip",
    time: 24,
    color: "#26262b",
    children: [
      {
        id: "r",
        label: "Research",
        time: 13,
        color: "#1f3bff",
        children: [
          { id: "r1", label: "Search trains", time: 5, children: [{ id: "r1a", label: "Open 6 pages", time: 3.4 }] },
          {
            id: "r2",
            label: "Search cabins",
            time: 7,
            children: [{ id: "r2a", label: "Open 14 pages", time: 4.6 }, { id: "r2b", label: "Compare", time: 1.8 }],
          },
        ],
      },
      {
        id: "w",
        label: "Write",
        time: 7,
        color: "#e8421a",
        children: [{ id: "w1", label: "Draft", time: 4.2 }, { id: "w2", label: "Shorten", time: 1.9 }],
      },
      { id: "c", label: "Check", time: 3.4, color: "#0b7a50", children: [{ id: "c1", label: "Prices", time: 2.1 }] },
    ],
  },
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "small", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", small: "#ffffff", warm: "#f4ecdc" };

export function FlameGraphDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: FlameGraphProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "small" ? { ...BASE, root: { id: "b", label: "Build", time: 9, color: "#6b4fd8", children: [{ id: "t", label: "Types", time: 4, children: [{ id: "t1", label: "Shop", time: 2.6 }] }, { id: "p", label: "Pictures", time: 3, color: "#e8431a" }, { id: "u", label: "Upload", time: 1.6, color: "#0b7a50" }] } } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <FlameGraph key={v} {...props} />
      </div>
    </main>
  );
}
