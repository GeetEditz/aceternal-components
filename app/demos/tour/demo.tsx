"use client";

import { useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { Tour, type TourProps } from "@/registry/tour/tour";

const VARIANTS = ["default", "light", "tight", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const STEPS = [
  { target: "#t-new", title: "Start here", text: "Every project begins with this button. It takes about a minute." },
  { target: "#t-chart", title: "Your week", text: "What came in, day by day. It updates while you watch." },
  { target: "#t-side", title: "Everything else", text: "Customers, invoices and settings are always on the left." },
  { target: "#t-team", title: "Bring your team", text: "Invite people whenever you like. They see only what you share." },
];
function App(look: Partial<TourProps>) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "clamp(104px, 20vw, 190px) minmax(0, 1fr)", width: "min(940px, 100%)", minHeight: 440, borderRadius: 22, overflow: "hidden", background: "#fff", border: "1px solid #e2e2e6" }}>
      <div style={{ padding: "20px 12px", background: "#fafafa", borderRight: "1px solid #ececef" }}>
        <strong style={{ display: "block", padding: "0 8px 18px", fontSize: 17, letterSpacing: "-0.03em" }}>Northwind</strong>
        <div id="t-side" style={{ display: "grid", fontSize: 15 }}>{["Overview", "Customers", "Invoices", "Settings"].map((s, i) => <span key={s} style={{ padding: "9px 8px", borderRadius: 10, background: i ? undefined : "#ececef", fontWeight: i ? 400 : 550 }}>{s}</span>)}</div>
      </div>
      <div style={{ padding: "20px clamp(12px, 3vw, 28px)", minWidth: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between" }}>
          <button type="button" onClick={() => setOpen(true)} style={{ height: 44, padding: "0 16px", border: "1px solid #d9d9de", borderRadius: 12, background: "#fff", color: "#111113", font: "inherit", fontWeight: 550, whiteSpace: "nowrap", cursor: "pointer" }}>Show me around</button>
          <span id="t-new" style={{ height: 44, padding: "0 16px", borderRadius: 12, background: "#1d3bff", color: "#fff", display: "flex", alignItems: "center", whiteSpace: "nowrap", fontWeight: 550 }}>New project</span>
        </div>
        <div id="t-chart" style={{ marginTop: 22, padding: 18, borderRadius: 16, border: "1px solid #ececef" }}>
          <span style={{ fontSize: 15, color: "#5f5f68" }}>This week</span>
          <strong style={{ display: "block", fontSize: 30, letterSpacing: "-0.04em" }}>$8,420</strong>
          <div aria-hidden style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120, marginTop: 14 }}>{[42, 66, 50, 88, 72, 30, 24].map((h, i) => <span key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 7, background: i === 3 ? "#1d3bff" : "#d5dbff" }} />)}</div>
        </div>
        <div id="t-team" style={{ display: "inline-flex", marginTop: 18, padding: 4 }}>{["#1d3bff", "#c9f24b", "#ff5b2e", "#d9d4ff"].map((c, i) => <span key={c} style={{ width: 38, height: 38, borderRadius: 19, background: c, border: "3px solid #fff", marginLeft: i ? -10 : 0 }} />)}</div>
      </div>
      <Tour accent="#1d3bff" {...look} steps={STEPS} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export function TourDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: "#ececef", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <App /> : null}
      {v === "light" ? <App shade="rgb(10 10 14 / .34)" /> : null}
      {v === "tight" ? <App space={3} radius={8} /> : null}
      {v === "dark" ? <App ink="#f4f4f5" paper="#18181b" accent="#c9f24b" accentInk="#111113" /> : null}
    </main>
  );
}
