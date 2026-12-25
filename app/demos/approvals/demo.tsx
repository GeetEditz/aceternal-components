"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Approvals, type ApprovalsProps } from "@/registry/approvals/approvals";

const BASE: ApprovalsProps = {
  items: [
    { id: "1", who: "Travel assistant", title: "Book two train tickets to Tartu", detail: "68 euros, Friday 09:12, can be changed until Thursday." },
    { id: "2", who: "Mail assistant", title: "Send the invitation to 42 people", detail: "The list has three addresses that bounced last time." },
    { id: "3", who: "Shop assistant", title: "Refund order 1182", detail: "The lamp arrived with a broken shade." },
    { id: "4", who: "Calendar", title: "Move the review to Monday", detail: "Everyone is free at 10:30." },
  ],
};
const VARIANTS = ["default", "dark", "words", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", words: "#ffffff", warm: "#f4ecdc" };

export function ApprovalsDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: ApprovalsProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "words" ? { ...BASE, words: { yes: "Send", no: "Hold", undo: "Bring it back" } } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Approvals key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
