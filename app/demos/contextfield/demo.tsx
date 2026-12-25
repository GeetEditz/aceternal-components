"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { ContextField, type ContextFieldProps } from "@/registry/contextfield/contextfield";

const BASE: ContextFieldProps = {
  parts: [
    { id: "sys", label: "Instructions", amount: 6200, color: "#111113" },
    { id: "tools", label: "Tools", amount: 14800, color: "#1f3bff" },
    { id: "files", label: "Files", amount: 47100, color: "#ff5a2e", removable: true },
    { id: "talk", label: "Conversation", amount: 98400, color: "#ffc21a", squeezeTo: 17600 },
    { id: "mem", label: "Memory", amount: 5300, color: "#0b8a5a" },
  ],
  total: 200000,
};
const NIGHT = onDark(BASE);
function Kept(props: ContextFieldProps) {
  const [parts, setParts] = useState(props.parts);
  return <ContextField {...props} parts={parts} onChange={setParts} />;
}
const VARIANTS = ["default", "dark", "large", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", large: "#ffffff", warm: "#f4ecdc" };

export function ContextFieldDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: ContextFieldProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214" } } : v === "large" ? { ...BASE, cells: 96 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Kept key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
