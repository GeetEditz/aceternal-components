"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Metro, type MetroProps } from "@/registry/metro/metro";

const BASE: MetroProps = {
  stations: [
    { id: "brief", label: "Brief", x: 0, y: 1, side: "bottom" },
    { id: "split", label: "Split up", x: 1, y: 1, side: "top", align: "end" },
    { id: "find", label: "Find sources", x: 2, y: 0 },
    { id: "read", label: "Read", x: 3, y: 0 },
    { id: "draw", label: "Sketch", x: 2, y: 2, side: "bottom" },
    { id: "photo", label: "Photos", x: 3, y: 2, side: "bottom" },
    { id: "type", label: "Layout", x: 4, y: 2, side: "bottom" },
    { id: "write", label: "Write", x: 3, y: 1, side: "bottom" },
    { id: "meet", label: "Put together", x: 5, y: 1, side: "top", align: "start" },
    { id: "check", label: "Check", x: 6, y: 1, side: "bottom", align: "end" },
    { id: "print", label: "Print", x: 7, y: 0 },
    { id: "web", label: "Website", x: 7, y: 2, side: "bottom" },
  ],
  lines: [
    {
      id: "ed",
      name: "Editor",
      color: "#1f3bff",
      stops: [
        { station: "brief", at: 0 },
        { station: "split", at: 1.2 },
        { station: "write", at: 4 },
        { station: "meet", at: 7.4 },
        { station: "check", at: 9 },
        { station: "print", at: 11 },
      ],
    },
    {
      id: "re",
      name: "Research",
      color: "#ff5a2e",
      stops: [{ station: "split", at: 1.2 }, { station: "find", at: 2.6 }, { station: "read", at: 4.2 }, { station: "meet", at: 7 }],
    },
    {
      id: "de",
      name: "Design",
      color: "#0b8a5a",
      stops: [
        { station: "split", at: 1.2 },
        { station: "draw", at: 3 },
        { station: "photo", at: 4.4 },
        { station: "type", at: 5.8 },
        { station: "meet", at: 7.4 },
        { station: "check", at: 9 },
        { station: "web", at: 11.4 },
      ],
    },
  ],
  label: "A magazine in the making",
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "still", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", still: "#ffffff", warm: "#f4ecdc" };

export function MetroDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: MetroProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214" } } : v === "still" ? { ...BASE, time: 5 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Metro key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
