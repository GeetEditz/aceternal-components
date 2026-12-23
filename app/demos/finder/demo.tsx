"use client";

import { useVariant } from "@/lib/use-variant";
import { Finder } from "@/registry/finder/finder";

const VARIANTS = ["default", "plain", "dark", "wide"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const icon = (d: string) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const CARD = icon("M2.5 5.5h15v9.5h-15zM2.5 9h15");
const CHART = icon("M3 17V9M8 17V4M13 17v-6M18 17V7");
const USER = icon("M10 10a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 10 10zM4 17a6 6 0 0 1 12 0");
const DOC = icon("M5 2.5h7l3.5 3.5v11.500H5zM8 10.5h5M8 13.5h5");
const ITEMS = [
  { id: "inv", label: "Create an invoice", note: "Payments", icon: CARD },
  { id: "rep", label: "Monthly report", note: "Reports", icon: CHART, keywords: "numbers chart" },
  { id: "cus", label: "Add a customer", note: "Customers", icon: USER },
  { id: "doc", label: "Read the documentation", note: "Help", icon: DOC },
  { id: "tea", label: "Invite a teammate", note: "Settings", icon: USER },
  { id: "tax", label: "Tax settings", note: "Settings", icon: CARD },
  { id: "sup", label: "Contact support", note: "Help", icon: DOC },
];
const PLAIN = ITEMS.map(({ id, label }) => ({ id, label }));

export function FinderDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Finder items={ITEMS} style={{ margin: "12vh auto 0" }} /> : null}
      {v === "plain" ? <Finder items={PLAIN} limit={3} style={{ margin: "12vh auto 0" }} /> : null}
      {v === "dark" ? <Finder ink="#f4f4f5" paper="#18181b" items={ITEMS} style={{ margin: "12vh auto 0" }} /> : null}
      {v === "wide" ? <Finder width={[360, 600]} label="What are you looking for?" hotkey="" items={ITEMS} style={{ margin: "12vh auto 0" }} /> : null}
    </main>
  );
}
