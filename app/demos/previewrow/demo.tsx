"use client";

import type { ReactNode } from "react";
import { useVariant } from "@/lib/use-variant";
import { PreviewRow, type PreviewItem, type PreviewRowProps } from "@/registry/previewrow/previewrow";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* ---------- Preview row: posters that come to life ---------- */
const art = (bg: string, title: string, ink: string, body: ReactNode) => function Art(open: boolean) {
  return (
    <span className="po" data-open={open ? "" : undefined} style={{ position: "relative", background: bg, color: ink }}>
      <svg viewBox="0 0 320 180" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden="true">
        {body}
        <text x="16" y="34" fill="currentColor" fontSize="25" fontWeight="700" letterSpacing="-.9">{title}</text>
      </svg>
    </span>
  );
};
const T = (id: string, title: string, bg: string, ink: string, meta: string, text: string, body: ReactNode): PreviewItem => ({
  id, title, href: `#${id}`, picture: art(bg, title, ink, body),
  details: (
    <div style={{ padding: "16px 18px 20px", fontSize: 15, lineHeight: 1.45 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <a href={`#${id}`} className="po-b" style={{ height: 44, padding: "0 20px 0 16px", borderRadius: 22, display: "inline-flex", alignItems: "center", gap: 8, background: "var(--pvr-i)", color: "var(--pvr-p)", fontWeight: 600 }}><svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2.500v15L17 10z" /></svg>Watch</a>
        <span style={{ opacity: 0.72 }}>{meta}</span>
      </div>
      <p style={{ margin: "12px 0 0" }}>{text}</p>
    </div>
  ),
});
const FILMS = [
  T("tide", "Tide tables", "#ffb21a", "#1a1206", "2026, 48 min", "A harbour master has written down the sea twice a day for forty years.", <><circle className="po-rise" cx="230" cy="96" r="40" fill="#fff4d6" />{[0, 1, 2, 3].map((i) => <path key={i} className={i % 2 ? "po-l" : "po-r"} d={`M-60 ${122 + i * 17}${"q20-13 40 0t40 0".repeat(6)}V200H-60z`} fill={["#1f3bff", "#1730d8", "#1026ad", "#0a1a80"][i]} />)}</>),
  T("tram", "The last tram", "#0e5a43", "#eafff0", "2025, 1 hr 12 min", "One night, one line, and everybody who rides it to the end.", <><path d="M0 154h320" stroke="#eafff0" strokeWidth="3" /><path d="M0 62h320" stroke="#eafff0" strokeWidth="1.500" /><g className="po-in"><path d="M190 62l-14 14h28z" fill="none" stroke="#eafff0" strokeWidth="2" /><rect x="92" y="76" width="200" height="70" rx="12" fill="#ff5a2e" /><rect x="92" y="120" width="200" height="8" fill="#fff" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={106 + i * 36} y="88" width="28" height="24" rx="4" fill="#ffe9a8" />)}<circle cx="130" cy="148" r="8" fill="#0a2a20" /><circle cx="254" cy="148" r="8" fill="#0a2a20" /></g></>),
  T("night", "Night shift", "#171a3d", "#ffffff", "2027, 6 episodes", "Bakers, drivers, nurses. What a city does while it sleeps.", <>{[[18, 90, 56], [80, 62, 48], [134, 104, 60], [200, 74, 46], [252, 50, 58]].map(([x, y, w], b) => <g key={b}><rect x={x} y={y} width={w} height="140" fill={b % 2 ? "#2b3170" : "#373e8c"} />{Array.from({ length: 12 }, (_, i) => { const wx = x! + 8 + (i % 3) * ((w! - 16) / 3), wy = y! + 10 + Math.floor(i / 3) * 20; return <rect key={i} className="po-win" style={{ transitionDelay: `${((i * 7 + b * 5) % 12) * 60}ms` }} x={wx} y={wy} width="9" height="11" fill={(i * 5 + b * 3) % 7 < 2 ? "#ffd24a" : "#1f2456"} />; })}</g>)}</>),
  T("salt", "Salt", "#ff8f9f", "#2a0a12", "2024, 54 min", "On an island where the harvest is white and the heat is not.", <><circle className="po-rise" cx="70" cy="110" r="26" fill="#fff" />{[[210, 60, 92], [150, 96, 60], [282, 92, 64]].map(([x, y, w], i) => <g key={i} className="po-up" style={{ transitionDelay: `${i * 80}ms` }}><path d={`M${x} ${y}l${w} 100h-${w! * 2}z`} fill="#fff" /><path d={`M${x} ${y}l${w} 100h-${w}z`} fill="#ffd7dc" /></g>)}<path d="M0 156h320v24H0z" fill="#d8455c" /></>),
  T("loud", "Loud", "#e6321b", "#ffffff", "2026, 1 hr 31 min", "The people who build the walls of sound, and what is left of their ears.", <g transform="translate(212 104)">{[92, 74, 56, 38, 20].map((r, i) => <circle key={r} className="po-beat" style={{ animationDelay: `${(4 - i) * 70}ms` }} r={r} fill={i % 2 ? "#e6321b" : "#17171a"} />)}</g>),
  T("road", "Long way round", "#8fd3ff", "#08233a", "2025, 5 episodes", "Two sisters, one small van and every coast road they could find.", <><path d="M0 96h320v84H0z" fill="#2f9e5b" /><path d="M0 96 60 62l46 34 52-44 70 44 40-22 52 22z" fill="#1c6f7e" /><path d="M152 96h16l92 84H60z" fill="#2c2f36" /><path className="po-road" d="M160 98v82" stroke="#fff" strokeWidth="6" strokeDasharray="10 12" /></>),
  T("paper", "Paper city", "#f4efe2", "#17171a", "2024, 42 min", "An architect who never built a house folds one every day.", <>{[["#1f3bff", 60, 0], ["#ff5a2e", 128, 1], ["#ffb21a", 196, 2], ["#0e5a43", 264, 3]].map(([c, x, i]) => <g key={String(x)} className="po-up" style={{ transitionDelay: `${Number(i) * 70}ms` }}><path d={`M${Number(x) - 30} ${100 - Number(i) * 9}l30-24 30 24v100h-60z`} fill={String(c)} /><path d={`M${x} ${76 - Number(i) * 9}l30 24v100h-30z`} fill="#000" opacity=".2" /></g>)}</>),
  T("north", "Due north", "#2b1fb8", "#ffffff", "2027, 1 hr 8 min", "A compass maker walks until the needle has nothing left to say.", <g transform="translate(206 100)"><circle r="68" fill="#fff" />{Array.from({ length: 24 }, (_, i) => <path key={i} d="M0-62v7" transform={`rotate(${i * 15})`} stroke="#2b1fb8" strokeWidth={i % 6 ? 2 : 5} />)}<g className="po-needle"><path d="M0-48 10 0H-10z" fill="#ff5a2e" /><path d="M0 48 10 0H-10z" fill="#17171a" /></g><circle r="4" fill="#fff" /></g>),
];

const VARIANTS = ["default", "light", "large", "tight"] as const;
export function PreviewRowDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const light = v === "light";
  const look: Partial<PreviewRowProps> = light ? { ink: "#111113", paper: "#ffffff" } : v === "large" ? { cardWidth: 400, grow: 1.22, radius: 18, gap: 16 } : v === "tight" ? { cardWidth: 220, grow: 1.7, gap: 3, radius: 0, delay: 60 } : {};
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", padding: "clamp(70px, 16vh, 150px) 0 280px", background: light ? "#ffffff" : "#0f0f12", color: light ? "#111113" : "#ffffff", fontFamily: SANS, overflowX: "clip" }}>
      <style>{`
.po-b:focus-visible{outline:3px solid var(--pvr-i);outline-offset:3px}
.po *{transform-box:view-box}.po-rise,.po-up,.po-l,.po-r,.po-in,.po-needle{transition:transform .9s cubic-bezier(.2,.9,.25,1)}
.po-rise{transform:translateY(34px)}[data-open]>.po-rise,.po[data-open] .po-rise{transform:translateY(-18px)}
.po-up{transform:translateY(26px)}.po[data-open] .po-up{transform:none}
.po-in{transform:translateX(56px)}.po[data-open] .po-in{transform:translateX(-40px);transition-duration:1.8s}
.po-needle{transform:rotate(-64deg)}.po[data-open] .po-needle{transform:rotate(22deg);transition:transform 1.4s cubic-bezier(.3,1.7,.4,1)}
.po-win{transition:fill .25s}.po[data-open] .po-win{fill:#ffd24a}
.po[data-open] .po-l{animation:po-l 3s linear infinite}.po[data-open] .po-r{animation:po-l 3.6s linear infinite reverse}
.po[data-open] .po-beat{animation:po-beat .9s ease-in-out infinite}.po[data-open] .po-road{animation:po-road .5s linear infinite}
@keyframes po-l{to{transform:translateX(-40px)}}@keyframes po-beat{40%{transform:scale(1.07)}}@keyframes po-road{to{stroke-dashoffset:-22}}
.po-beat{transform-box:fill-box!important;transform-origin:center}.po-needle{transform-box:fill-box!important;transform-origin:center}
@media(prefers-reduced-motion:reduce){.po *{animation:none!important;transition:none!important}}`}</style>
      <h1 style={{ margin: "0 0 14px", padding: "0 max(20px, 4vw)", fontSize: 24, fontWeight: 600, letterSpacing: "-0.03em" }}>Short documentaries</h1>
      <PreviewRow items={FILMS} label="Short documentaries" side="max(20px, 4vw)" {...look} />
    </main>
  );
}
