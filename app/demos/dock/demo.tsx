"use client";

import { useState, type ReactNode } from "react";

import { useVariant } from "@/lib/use-variant";
import { Dock, type DockItem } from "@/registry/dock/dock";

const VARIANTS = ["default", "dark", "seven", "slow"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";
const svg = (bg: string, art: ReactNode) => (
  <svg viewBox="0 0 100 100">
    <rect width="100" height="100" fill={bg} />
    {art}
  </svg>
);
const APPS = [
  { id: "folio", label: "Folio", line: "Notes that read like pages.", bg: "#ff5a2e", icon: svg("#ff5a2e", <><path d="M26 20h34l16 16v44H26z" fill="#fff" /><path d="M60 20l16 16H60z" fill="#111" /></>) },
  { id: "tempo", label: "Tempo", line: "A timer that keeps the beat.", bg: "#111113", icon: svg("#111113", <><circle cx="50" cy="50" r="29" fill="none" stroke="#fff" strokeWidth="9" /><path d="M50 50V30" stroke="#c9f24b" strokeWidth="9" strokeLinecap="round" /></>) },
  { id: "relay", label: "Relay", line: "Send any file to any screen.", bg: "#1f3bff", icon: svg("#1f3bff", <path d="M22 50a28 28 0 0 1 28-28v56a28 28 0 0 1-28-28zM56 22a28 28 0 0 1 0 56z" fill="#fff" />) },
  { id: "plot", label: "Plot", line: "Charts from a pasted table.", bg: "#c9f24b", icon: svg("#c9f24b", <path d="M22 56h15v22H22zM42.500 40h15v38h-15zM63 22h15v56H63z" fill="#111" />) },
  { id: "hush", label: "Hush", line: "Quiet for loud rooms.", bg: "#ffd23f", icon: svg("#ffd23f", <path d="M62 20a32 32 0 1 0 18 44A26 26 0 0 1 62 20z" fill="#111" />) },
];
const MORE = [
  ...APPS,
  { id: "knot", label: "Knot", line: "Links that never break.", bg: "#8f7bff", icon: svg("#8f7bff", <><circle cx="38" cy="50" r="17" fill="none" stroke="#fff" strokeWidth="9" /><circle cx="62" cy="50" r="17" fill="none" stroke="#fff" strokeWidth="9" /></>) },
  { id: "stack", label: "Stack", line: "Every receipt in one pile.", bg: "#ff9ec4", icon: svg("#ff9ec4", <path d="M24 26h52v12H24zM24 44h52v12H24zM24 62h52v12H24z" fill="#111" />) },
];
const glyph = (bg: string, fg: string, d: string) => svg(bg, <path d={d} fill="none" stroke={fg} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />);

export function DockDemo() {
  const v = useVariant(VARIANTS);
  const [flip, setFlip] = useState(false);
  if (!v) return null;
  const dark = (v === "dark") !== flip;
  const apps = v === "seven" ? MORE : v === "slow" ? APPS.slice(0, 3) : APPS;
  const [ink, paper] = dark ? ["#f4f4f5", "#0c0c0e"] : ["#0c0c0e", "#f3f3f1"];
  const pinned: DockItem[] = [
    { id: "mail", label: "Mail", href: "mailto:hello@example.com", icon: glyph("#ffffff", "#111", "M24 32h52v36H24zM24 34l26 20 26-20") },
    { id: "work", label: "All work", href: "#folio", icon: glyph("#8f7bff", "#fff", "M28 28h16v16H28zM56 28h16v16H56zM28 56h16v16H28zM56 56h16v16H56z") },
    { id: "light", label: dark ? "Light" : "Dark", onClick: () => setFlip((f) => !f), icon: svg(dark ? "#2b2b30" : "#9ad4ff", <circle cx="50" cy="50" r="20" fill={dark ? "#f4f4f5" : "#fff"} />) },
  ];
  return (
    <main style={{ background: paper, color: ink, fontFamily: SANS, minHeight: "100vh", transition: "background .3s, color .3s", overflowX: "clip" }}>
      <section style={{ padding: "clamp(28px, 6vh, 64px) 20px 0", minHeight: "92svh", boxSizing: "border-box", textAlign: "center" }}>
        <Dock key={v} items={apps.map((a) => ({ id: a.id, label: a.label, icon: a.icon, href: `#${a.id}` }))} pinned={v === "seven" ? undefined : v === "slow" ? pinned.slice(0, 1) : pinned} {...(v === "slow" ? { length: 620, bigSize: 68, size: 44, magnify: false } : null)} ink={ink} paper={dark ? "#26262a" : "#ffffff"}>
          <div style={{ width: 104, height: 104, borderRadius: v === "seven" ? 28 : "50%", background: ink, color: paper, display: "grid", placeItems: "center", fontSize: 40, fontWeight: 700, letterSpacing: "-0.06em" }}>{v === "seven" ? "7" : "ml"}</div>
        </Dock>
        <h1 style={{ margin: "28px 0 0", fontSize: "clamp(38px, 5.4vw, 76px)", lineHeight: 1, letterSpacing: "-0.055em", fontWeight: 700, textWrap: "balance" }}>{v === "seven" ? "Seven tools, one bill." : v === "slow" ? "Three small apps, no hurry." : "Five small apps, one careful maker."}</h1>
        <p style={{ margin: "20px auto 0", maxWidth: 460, textWrap: "balance", fontSize: 18, lineHeight: 1.45, opacity: 0.66 }}>Mara Lind builds tools for the desk, the phone and the web.</p>
      </section>
      {apps.map((a) => (
        <section key={a.id} id={a.id} style={{ width: "min(1080px, 100% - 32px)", margin: "0 auto 24px", minHeight: "68vh", borderRadius: 28, background: dark ? "#19191c" : "#ffffff", padding: "clamp(24px, 4vw, 48px)", boxSizing: "border-box", display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "clamp(56px, 9vw, 128px)", lineHeight: 0.9, letterSpacing: "-0.06em", fontWeight: 700 }}>{a.label}</h2>
            <p style={{ margin: "20px 0 0", fontSize: "clamp(18px, 2vw, 26px)", letterSpacing: "-0.02em" }}>{a.line}</p>
          </div>
          <div style={{ width: "min(320px, 62vw)", aspectRatio: "1", borderRadius: "24%", overflow: "hidden" }}>{a.icon}</div>
        </section>
      ))}
      <div style={{ height: 120 }} />
    </main>
  );
}
