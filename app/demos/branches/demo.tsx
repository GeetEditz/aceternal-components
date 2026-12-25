"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Branches, type BranchesProps } from "@/registry/branches/branches";

const BASE: BranchesProps = {
  steps: ["Read the brief", "Find 14 cabins", "Pick by price", "Ask about dogs", "Book"],
  retry: (s, a) => [["Pick by view", "Ask about dogs", "Book"], ["Pick by distance", "Call them", "Book"]][a % 2]!.slice(Math.max(0, s - 1)),
};
const VARIANTS = ["default", "dark", "colors", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", colors: "#ffffff", warm: "#f4ecdc" };

export function BranchesDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: BranchesProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "colors" ? { ...BASE, colors: ["#e8431a", "#0b7a50", "#6b4fd8"] } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Branches key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
