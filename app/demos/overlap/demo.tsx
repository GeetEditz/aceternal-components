"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Overlap, type OverlapProps } from "@/registry/overlap/overlap";

const BASE: OverlapProps = {
  label: "Files",
  people: [{ id: "a", name: "Ada", color: "#1f3bff" }, { id: "b", name: "Bo", color: "#e8431a" }, { id: "c", name: "Cleo", color: "#0b7a50" }],
  files: [
    { id: "1", name: "Prices", changes: { a: "Shows prices with tax", c: "Shows prices without tax" } },
    { id: "2", name: "Receipt", changes: { a: "New layout" } },
    { id: "3", name: "Welcome mail", changes: { b: "Says hello by name", c: "Starts with the date" } },
    { id: "4", name: "Opening hours", changes: { b: "Closed on Monday" } },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "words", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", words: "#ffffff", warm: "#f4ecdc" };

export function OverlapDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: OverlapProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "words" ? { ...BASE, words: { pick: (n) => `${n} to choose`, ready: "Ready to merge", join: "Merge", joined: "Merged" } } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Overlap key={v} {...props} />
      </div>
    </main>
  );
}
