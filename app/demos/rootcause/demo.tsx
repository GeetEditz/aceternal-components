"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { RootCause, type RootCauseProps } from "@/registry/rootcause/rootcause";

const BASE: RootCauseProps = {
  root: {
    id: "0",
    label: "Nobody can pay",
    found: "The shop asked the bank for a price with a comma in it, so the bank said no.",
    children: [
      { id: "bank", label: "The bank is down", found: "Other shops can use it right now." },
      {
        id: "price",
        label: "The price is wrong",
        found: "The amount we send is not what the bank expects.",
        children: [
          { id: "tax", label: "Tax is missing", found: "Tax is there, and it is right." },
          { id: "comma", label: "A comma, not a dot", found: "Since the last update we send 12,50 and not 12.50.", true: true },
        ],
      },
      { id: "card", label: "Cards are refused", found: "The same cards work in the other shop." },
    ],
  },
  order: ["bank", "card", "price", "tax", "comma"],
};
const VARIANTS = ["default", "dark", "fast", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", fast: "#ffffff", warm: "#f4ecdc" };

export function RootCauseDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: RootCauseProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "fast" ? { ...BASE, pace: 0.5 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <RootCause key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
