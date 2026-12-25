"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { LayerLoad, type LayerLoadProps } from "@/registry/layerload/layerload";

const BASE: LayerLoadProps = {
  name: "Small model, 7B",
  parts: [
    { id: "1", label: "Part 1", size: 1600 },
    { id: "2", label: "Part 2", size: 1500 },
    { id: "3", label: "Part 3", size: 1100 },
    { id: "4", label: "Words", size: 160 },
    { id: "5", label: "Licence", size: 12 },
  ],
  speed: 520,
};
const VARIANTS = ["default", "dark", "one", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", one: "#ffffff", warm: "#f4ecdc" };

export function LayerLoadDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: LayerLoadProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "one" ? { ...BASE, together: 1 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <LayerLoad key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
