"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { TokenNet, type TokenNetProps } from "@/registry/tokennet/tokennet";

const BASE: TokenNetProps = {
  places: [
    { id: "a", label: "Recipe", x: 0, y: 0.05, full: true },
    { id: "b", label: "Photos", x: 0, y: 0.95, full: true },
    { id: "c", label: "Text ready", x: 0.42, y: 0.05 },
    { id: "d", label: "Pictures ready", x: 0.42, y: 0.95 },
    { id: "e", label: "Page ready", x: 0.79, y: 0.5 },
  ],
  steps: [
    { id: "s1", label: "Write", who: "Wim", color: "#1f3bff", x: 0.2, y: 0.05, needs: ["a"], gives: ["c"], seconds: 2.6 },
    { id: "s2", label: "Retouch", who: "Rui", color: "#e8431a", x: 0.2, y: 0.95, needs: ["b"], gives: ["d"], seconds: 4.4 },
    { id: "s3", label: "Lay it out", who: "Cleo", color: "#0b7a50", x: 0.6, y: 0.5, needs: ["c", "d"], gives: ["e"], seconds: 2.4 },
    { id: "s4", label: "Print", who: "You", color: "#6b4fd8", x: 0.95, y: 0.5, needs: ["e"], gives: [], seconds: 1.6, ask: "Print it" },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "tall", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", tall: "#ffffff", warm: "#f4ecdc" };

export function TokenNetDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: TokenNetProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "tall" ? { ...BASE, height: 540 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <TokenNet key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
