"use client";

import { useVariant } from "@/lib/use-variant";
import { Ledger, type LedgerColumn } from "@/registry/ledger/ledger";

const VARIANTS = ["default", "plain", "green", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

type Bill = { id: string; who: string; day: number; state: string; sum: number };
const BILLS: Bill[] = [["2041", "Harbour Cinema", 3, "Paid", 1240], ["2042", "Olsen & Daughters", 5, "Open", 386.5], ["2043", "Café Mirador", 8, "Late", 92], ["2044", "Northwind", 9, "Open", 2875], ["2045", "Studio Ferro", 14, "Paid", 640.25], ["2046", "Lindqvist Boats", 17, "Open", 1510], ["2047", "Paper Museum", 21, "Late", 458.8]].map(([id, who, day, state, sum]) => ({ id, who, day, state, sum }) as Bill);
const STATE: Record<string, [string, string]> = { Paid: ["#d3f3e0", "#0b5c33"], Open: ["#c9d2ff", "#1c2f9e"], Late: ["#ffdccf", "#8a2408"] };
const euro = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const COLUMNS: LedgerColumn<Bill>[] = [
  { id: "id", title: "Number", value: (b) => b.id, minor: true },
  { id: "who", title: "Customer", value: (b) => b.who, show: (b) => <strong style={{ fontWeight: 550 }}>{b.who}</strong> },
  { id: "day", title: "Date", value: (b) => b.day, show: (b) => `${b.day} March`, minor: true },
  { id: "state", title: "State", value: (b) => b.state, show: (b) => <span style={{ padding: "4px 10px", borderRadius: 9, fontSize: 14, fontWeight: 550, background: STATE[b.state]![0], color: STATE[b.state]![1] }}>{b.state}</span> },
  { id: "sum", title: "Amount", value: (b) => b.sum, show: (b) => euro(b.sum), end: true },
];
const actions = (_: Bill[], clear: () => void) => ["Download", "Send again"].map((t) => <button key={t} type="button" onClick={clear} style={{ height: 44, padding: "0 16px", borderRadius: 12, background: "color-mix(in oklab, currentColor 15%, transparent)", fontWeight: 550 }}>{t}</button>);
const ALL = { caption: "Invoices in March", rows: BILLS, columns: COLUMNS, name: (b: Bill) => `Invoice ${b.id}, ${b.who}`, amount: (b: Bill) => b.sum, format: euro, style: { maxWidth: 980 } };

export function LedgerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Ledger {...ALL} actions={actions} /> : null}
      {v === "plain" ? <Ledger {...ALL} /> : null}
      {v === "green" ? <Ledger {...ALL} accent="#0f7a4d" actions={actions} /> : null}
      {v === "dark" ? <Ledger {...ALL} ink="#f4f4f5" paper="#09090b" accent="#8ea0ff" actions={actions} /> : null}
    </main>
  );
}
