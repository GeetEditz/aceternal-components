"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { SourceLines, type SourceLinesProps } from "@/registry/sourcelines/sourcelines";

const BASE: SourceLinesProps = {
  title: "Invoice for November",
  from: "From Mara, 30 November",
  text: [
    "Hello,\n\nthank you for the good work. Here is the ",
    { id: "no", text: "invoice 20418" },
    " for the garden. The total is ",
    { id: "sum", text: "4,280 euros" },
    ", to be paid by ",
    { id: "due", text: "15 December" },
    ".\n\nBest wishes,\nMara from ",
    { id: "who", text: "North Garden" },
  ],
  fields: [
    { id: "who", label: "Company", value: "North Garden", color: "#1f3bff" },
    { id: "no", label: "Number", value: "20418", color: "#6b4fd8" },
    { id: "sum", label: "Amount", value: "4,280 €", color: "#0b7a50" },
    { id: "due", label: "Pay by", value: "15 Dec", color: "#e8431a" },
    { id: "acc", label: "Account", color: "#2a2a30" },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "missing", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", missing: "#ffffff", warm: "#f4ecdc" };

export function SourceLinesDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: SourceLinesProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "missing" ? { ...BASE, missingText: "We have to ask" } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <SourceLines key={v} {...props} />
      </div>
    </main>
  );
}
