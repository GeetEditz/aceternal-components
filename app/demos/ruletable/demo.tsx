"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { RuleTable, type RuleTableProps } from "@/registry/ruletable/ruletable";

const BASE: RuleTableProps = {
  requests: [
    { id: "1", name: "Noah", values: { sum: 320, kind: "Gold", days: 41 } },
    { id: "2", name: "Mila", values: { sum: 38, kind: "Basic", days: 12 } },
    { id: "3", name: "Sam", values: { sum: 900, kind: "Gold", days: 5 } },
    { id: "4", name: "Ivy", values: { sum: 120, kind: "Basic", days: 75 } },
  ],
  columns: [{ id: "sum", label: "Amount", format: (v) => `${v} €` }, { id: "kind", label: "Member" }, { id: "days", label: "Days ago" }],
  rules: [{ id: "1", when: { sum: { text: "over 500", fits: (v) => +v > 500 } }, then: "Ask a person", color: "#a86800" }, { id: "2", when: { sum: { text: "up to 50", fits: (v) => +v <= 50 }, days: { text: "up to 30", fits: (v) => +v <= 30 } }, then: "Pay back", color: "#0b7a50" }, { id: "3", when: { kind: { text: "Gold", fits: (v) => v === "Gold" }, days: { text: "up to 60", fits: (v) => +v <= 60 } }, then: "Pay back", color: "#0b7a50" }, { id: "4", when: { days: { text: "over 60", fits: (v) => +v > 60 } }, then: "Say no", color: "#e8431a" }, { id: "5", when: {}, then: "Ask a person", color: "#a86800" }],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "fast", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", fast: "#ffffff", warm: "#f4ecdc" };

export function RuleTableDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: RuleTableProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "fast" ? { ...BASE, pace: 0.15 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <RuleTable key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
