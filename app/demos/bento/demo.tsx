"use client";

import { useVariant } from "@/lib/use-variant";
import { Bento, type BentoItem } from "@/registry/bento/bento";

const VARIANTS = ["default", "quiet", "sharp", "last"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const T = "all .7s cubic-bezier(.3,1.12,.3,1)";
const ART: Record<string, (open: boolean) => React.ReactNode> = {
  insight: () => (
    <svg viewBox="0 0 400 300" preserveAspectRatio="none" width="100%" height="62%" style={{ marginTop: "7%" }}><path d="M0 210C50 200 70 130 120 140s70 70 120 30 60-120 160-130" fill="none" stroke="currentColor" strokeWidth="4" vectorEffect="non-scaling-stroke" /><path d="M0 210C50 200 70 130 120 140s70 70 120 30 60-120 160-130V300H0z" fill="currentColor" opacity=".12" /></svg>
  ),
  team: (o) => (
    <span style={{ position: "absolute", left: "50%", top: "31%" }}>
      {["#111113", "#1d3bff", "#ff5b2e", "#c9f24b", "#b9a4ff"].map((c, i) => {
        const a = (i / 5) * Math.PI * 2 - 1.57;
        return <span key={c} style={{ position: "absolute", left: -32, top: -32, width: 64, height: 64, borderRadius: 32, background: c, border: "4px solid #fff", boxSizing: "border-box", transform: o ? `translate(${Math.round(Math.cos(a) * 84)}px, ${Math.round(Math.sin(a) * 66)}px)` : `translateX(${(i - 2) * 21}px)`, transition: T }} />;
      })}
    </span>
  ),
  speed: (o) => <span style={{ position: "absolute", left: 22, top: 14, whiteSpace: "nowrap", fontSize: "clamp(58px, 7vw, 96px)", fontWeight: 600, letterSpacing: "-0.07em", lineHeight: 1.1, transformOrigin: "0 0", transform: `scale(${o ? 2 : 1})`, transition: T }}>84<span style={{ fontSize: "0.34em", letterSpacing: "-0.02em" }}> ms</span></span>,
  safe: (o) => (
    <svg viewBox="0 0 200 150" width="100%" height="66%"><path d="M76 72V50a24 24 0 0 1 48 0v22" fill="none" stroke="currentColor" strokeWidth="9" style={{ transform: o ? "none" : "translateY(-13px)", transition: T }} /><rect x="60" y="68" width="80" height="60" rx="14" fill="currentColor" /></svg>
  ),
  apps: (o) => (
    <span style={{ position: "absolute", left: 22, right: "clamp(20px, 5vw, 60px)", top: "clamp(22px, calc(62px - 5vw), 60px)", display: "grid", gap: 9 }}>
      {["Calendar", "Mail", "Invoices", "Notes"].map((n, i) => (
        <span key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, fontWeight: 500, height: 32, opacity: o || i < 2 ? 1 : 0, transition: T }}>
          {n}
          <span style={{ width: 44, height: 26, borderRadius: 13, background: "#111113", padding: 4, boxSizing: "border-box" }}><span style={{ display: "block", width: 18, height: 18, borderRadius: 9, background: "#fff", transform: o || i % 2 ? "translateX(18px)" : "none", opacity: o || i % 2 ? 1 : 0.55, transition: T, transitionDelay: `${i * 60}ms` }} /></span>
        </span>
      ))}
    </span>
  ),
  world: (o) => (
    <svg viewBox="0 0 200 150" width="100%" height="70%"><g fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="100" cy="74" r="54" /><ellipse cx="100" cy="74" rx={o ? 40 : 22} ry="54" style={{ transition: T }} /><ellipse cx="100" cy="74" rx={o ? 12 : 0} ry="54" style={{ transition: T }} /><path d="M46 74h108M54 46h92M54 102h92" /></g></svg>
  ),
};
const item = (id: string, title: string, text: string, background: string, color = "#111113"): BentoItem => ({ id, title, text, background, color, art: ART[id]! });
const FEATURES = [
  item("insight", "Insight", "See what changed this week, and who it changed for, before anybody has to ask.", "#1d3bff", "#fff"),
  item("team", "Together", "Everybody works on the same page at the same time, with their name next to their work.", "#fff"),
  item("speed", "Fast", "Every page opens in less than a tenth of a second, on an old phone as well.", "#c9f24b"),
  item("safe", "Private", "Your data is locked before it leaves the browser. We could not read it if we tried.", "#111113", "#fff"),
  item("apps", "Connected", "Works with the tools you already have. Turn one on and it starts right away.", "#ff5b2e"),
  item("world", "Everywhere", "Thirty regions, one address. Visitors always get the one that is closest to them.", "#d9d4ff"),
];
const PLAIN = FEATURES.map((f) => ({ ...f, background: "#fff", color: "#111113" }));
const MAX = { maxWidth: 1120, margin: "0 auto" };

export function BentoDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: "#ececef", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Bento items={FEATURES} style={MAX} /> : null}
      {v === "quiet" ? <Bento items={PLAIN} style={MAX} /> : null}
      {v === "sharp" ? <Bento radius={0} gap={2} items={FEATURES} style={MAX} /> : null}
      {v === "last" ? <Bento defaultOpen="world" items={FEATURES} style={MAX} /> : null}
    </main>
  );
}
