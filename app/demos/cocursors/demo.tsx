"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { CoCursors, type CoCursorsProps } from "@/registry/cocursors/cocursors";

const BASE: CoCursorsProps = {
  writers: [{ id: "a", name: "Ada", color: "#1f3bff" }, { id: "b", name: "Bo", color: "#e8431a" }],
  blocks: [
    { title: true, parts: ["The night ", { id: "1", by: "a", old: "train", new: "sleeper", at: 0.6 }, " is back"] },
    {
      parts: [
        "From June you can sleep your way to the coast. The train leaves at ",
        { id: "2", by: "b", old: "about ten", new: "22:10", at: 1.4 },
        " and arrives before breakfast.",
      ],
    },
    {
      parts: [
        "Bring a book.",
        { id: "3", by: "a", new: " Bring a bicycle too, there is room for eight.", at: 3 },
        { id: "4", by: "b", old: " We are very excited about this.", at: 4.4 },
      ],
    },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "words", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", words: "#ffffff", warm: "#f4ecdc" };

export function CoCursorsDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: CoCursorsProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "words" ? { ...BASE, words: { keep: "Accept", drop: "Reject", keepAll: "Accept all", left: (n) => `${n} changes`, done: "Finished" } } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <CoCursors key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
