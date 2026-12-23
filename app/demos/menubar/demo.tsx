"use client";

import { useVariant } from "@/lib/use-variant";
import { Menubar, type MenubarItem } from "@/registry/menubar/menubar";

const VARIANTS = ["default", "simple", "dark", "list"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const icon = (d: string) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const ITEMS: MenubarItem[] = [
  { label: "Product", columns: 2, links: [
    { label: "Reports", note: "Numbers your team will read", href: "#reports", icon: icon("M3 17V9M8 17V4M13 17v-6M18 17V7") },
    { label: "Payments", note: "Cards, wallets and invoices", href: "#payments", icon: icon("M2.5 5.5h15v9.5h-15zM2.5 9h15") },
    { label: "Customers", note: "Everyone you work with", href: "#customers", icon: icon("M10 10a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 10 10zM4 17a6 6 0 0 1 12 0") },
    { label: "Automations", note: "Let the routine run itself", href: "#automations", icon: icon("M11 2.5L4.5 11.5H10L9 17.5l6.500-9H10z") },
  ] },
  { label: "Developers", links: [
    { label: "Documentation", note: "Start in ten minutes", href: "#docs", icon: icon("M5 2.5h7l3.5 3.5v11.500H5zM8 10.5h5M8 13.5h5") },
    { label: "API reference", note: "Every endpoint, with examples", href: "#api", icon: icon("M7 6l-4 4 4 4M13 6l4 4-4 4") },
    { label: "Community", note: "Ask and answer", href: "#community", icon: icon("M3 4h14v10H9l-4 3.5V14H3z") },
  ] },
  { label: "Company", links: [
    { label: "About us", note: "Who we are and why", href: "#about" },
    { label: "Journal", note: "Notes from the team", href: "#journal" },
  ], aside: <div style={{ width: 210, height: "100%", boxSizing: "border-box", padding: 18, borderRadius: 14, background: "#1d3bff", color: "#fff", display: "flex", alignItems: "flex-end", lineHeight: 1.35 }}>We are hiring in Lisbon and remotely</div> },
  { label: "Pricing", href: "#pricing" },
];
const PLAIN = ITEMS.map((i) => ({ ...i, aside: undefined, links: i.links?.map(({ label, href }) => ({ label, href })) }));
const brand = <strong style={{ fontSize: 18, letterSpacing: "-0.03em" }}>Northwind</strong>;
const start = (bg: string, ink: string) => <a href="#start" style={{ height: 44, padding: "0 18px", display: "flex", alignItems: "center", borderRadius: 12, background: bg, color: ink, fontWeight: 500 }}>Get started</a>;

export function MenubarDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#e9e9ec", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Menubar brand={brand} items={ITEMS} action={start("#111113", "#fff")} /> : null}
      {v === "simple" ? <Menubar brand={brand} items={PLAIN} action={start("#111113", "#fff")} /> : null}
      {v === "dark" ? <Menubar ink="#f4f4f5" paper="#18181b" brand={brand} items={ITEMS} action={start("#f4f4f5", "#111113")} /> : null}
      {v === "list" ? <Menubar breakpoint={5000} brand={brand} items={ITEMS} action={start("#111113", "#fff")} /> : null}
    </main>
  );
}
