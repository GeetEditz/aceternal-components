"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { AgentTree, type AgentTreeProps } from "@/registry/agenttree/agenttree";

const BASE: AgentTreeProps = {
  root: {
    id: "l",
    name: "Lena",
    role: "Leads",
    task: "Plan the summer school by Friday",
    color: "#1f3bff",
    cost: 0.62,
    start: 0,
    end: 12,
    children: [
      {
        id: "r",
        name: "Rui",
        role: "Research",
        task: "Find out what five other schools do",
        color: "#e8431a",
        cost: 0.18,
        start: 1.2,
        end: 8,
        children: [
          { id: "a", name: "Ada", task: "Read their price pages", color: "#e8431a", cost: 0.03, start: 2.4, end: 5 },
          { id: "b", name: "Bo", task: "Sum up 120 reviews", color: "#e8431a", cost: 0.08, start: 3.2, end: 7 },
        ],
      },
      { id: "w", name: "Wim", role: "Writes", task: "Words for the three courses", color: "#0b7a50", cost: 0.12, start: 2, end: 9 },
      {
        id: "c",
        name: "Cleo",
        role: "Builds",
        task: "Put the sign-up page together",
        color: "#6b4fd8",
        cost: 0.36,
        start: 2.8,
        end: 11,
        children: [{ id: "t", name: "Tom", task: "Test it on old phones", color: "#6b4fd8", cost: 0.06, start: 7, end: 10 }],
      },
    ],
  },
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "fast", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", fast: "#ffffff", warm: "#f4ecdc" };

export function AgentTreeDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: AgentTreeProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "fast" ? { ...BASE, speed: 3 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <AgentTree key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
