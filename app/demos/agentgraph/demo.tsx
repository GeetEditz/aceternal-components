"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { AgentGraph, type AgentGraphProps } from "@/registry/agentgraph/agentgraph";

const BASE: AgentGraphProps = {
  nodes: [
    { id: "l", label: "Lead", note: "Splits the work", x: 0.5, y: 0.5, color: "#1f3bff" },
    { id: "w", label: "Writer", note: "Drafts", x: 0.2, y: 0.5, color: "#0b7a50" },
    { id: "r", label: "Research", note: "Reads", x: 0.8, y: 0.5, color: "#e8431a" },
    { id: "y", label: "You", x: 0.5, y: 0.02, color: "#2a2a30", tool: true },
    { id: "m", label: "Mail", x: 0.05, y: 0.97, color: "#0b7a50", tool: true },
    { id: "d", label: "Docs", x: 0.35, y: 0.97, color: "#0b7a50", tool: true },
    { id: "s", label: "Search", x: 0.66, y: 0.97, color: "#e8431a", tool: true },
    { id: "b", label: "Base", x: 0.96, y: 0.97, color: "#e8431a", tool: true },
  ],
  calls: [
    { from: "y", to: "l", at: 0.4, text: "plan the open day" },
    { from: "l", to: "r", at: 2.4, text: "who came last year?" },
    { from: "r", to: "b", at: 3.1, text: "get last year's list" },
    { from: "l", to: "w", at: 3.6, text: "write the invitation" },
    { from: "r", to: "s", at: 5.2, text: "other events that day" },
    { from: "w", to: "d", at: 5.8, text: "open the old invitation" },
    { from: "r", to: "l", at: 7.5, text: "214 guests, no clash" },
    { from: "l", to: "y", at: 9.4, text: "is 14 May all right?", waits: 2 },
    { from: "w", to: "m", at: 14, text: "send it to 214 people" },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "tall", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", tall: "#ffffff", warm: "#f4ecdc" };

export function AgentGraphDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: AgentGraphProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "tall" ? { ...BASE, height: 560 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <AgentGraph key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
