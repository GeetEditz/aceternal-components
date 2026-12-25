"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { InlineDiff, type InlineDiffProps } from "@/registry/inlinediff/inlinediff";

const BASE: InlineDiffProps = {
  text: [
    "We are ",
    { id: "1", old: "very excited to announce that we will be opening", new: "opening" },
    " a second workshop in ",
    { id: "2", old: "the near future", new: "May" },
    ". It has room for twelve people",
    { id: "3", new: ", a kiln" },
    " and a long table. ",
    { id: "4", old: "Please do not hesitate to reach out.", new: "Come and see it." },
  ],
};
const VARIANTS = ["default", "dark", "words", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", words: "#ffffff", warm: "#f4ecdc" };

export function InlineDiffDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: InlineDiffProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "words" ? { ...BASE, words: { take: "Yes", leave: "No", all: "Yes to all" } } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <InlineDiff key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
