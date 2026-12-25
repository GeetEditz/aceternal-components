"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Consensus, type ConsensusProps } from "@/registry/consensus/consensus";

const BASE: ConsensusProps = {
  answers: ["Train", "Plane", "Night bus"],
  voters: [
    { id: "a", name: "Ada", color: "#1f3bff", votes: [0, 0, 0] },
    { id: "b", name: "Bo", color: "#e8421a", votes: [1, 1, 0] },
    { id: "c", name: "Cleo", color: "#0b7a50", votes: [2, 0, 0] },
    { id: "d", name: "Dov", color: "#b37400", votes: [1, 1, 1] },
    { id: "e", name: "Eva", color: "#6b4fd8", votes: [2, 1, 0] },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "quick", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", quick: "#ffffff", warm: "#f4ecdc" };

export function ConsensusDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: ConsensusProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "quick" ? { ...BASE, seconds: 0.6 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Consensus key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
