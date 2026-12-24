"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Rebuild } from "@/registry/rebuild/rebuild";

const VARIANTS = ["default", "fast", "one", "dark"] as const;
const PAGES = ["Home", "Work", "Prices"] as const;
type Page = (typeof PAGES)[number];
const LOOK: Record<Page, { bg: string; ink: string }> = { Home: { bg: "#ffffff", ink: "#111113" }, Work: { bg: "#1d3bff", ink: "#ffffff" }, Prices: { bg: "#c9f24b", ink: "#111113" } };
const WORK = [["Harbour Hall", "#ff5b2e"], ["Nord Bakery", "#ffd24a"], ["City Library", "#ffffff"], ["Oda Museum", "#111113"], ["Vale Cycles", "#c9f24b"], ["Lumen", "#d9d4ff"]] as const;
const COST = [["Identity", "6 weeks", "€9,000"], ["Website", "8 weeks", "€14,000"], ["Packaging", "5 weeks", "€7,500"], ["Workshop", "2 days", "€2,400"]] as const;

function Site({ look = LOOK, ...rest }: { look?: typeof LOOK; speed?: number; color?: string }) {
  const [page, setPage] = useState<Page>("Home");
  const { bg, ink } = look[page];
  const title = { margin: 0, fontSize: "clamp(44px, 8.4vw, 128px)", lineHeight: 0.92, letterSpacing: "-0.06em", fontWeight: 700 } as const;
  return (
    <Rebuild view={page} {...rest}>
      <div style={{ background: bg, color: ink, minHeight: "100svh", boxSizing: "border-box", padding: "20px clamp(16px, 3vw, 44px) 40px" }}>
        <nav aria-label="Studio" style={{ display: "flex", gap: 6, marginBottom: "clamp(36px, 7vh, 80px)", marginLeft: -14 }}>
          {PAGES.map((p) => (
            <button key={p} type="button" aria-current={p === page ? "page" : undefined} onClick={() => setPage(p)} style={{ height: 46, padding: "0 14px", border: 0, background: "none", color: "inherit", font: "inherit", fontSize: 18, fontWeight: 550, cursor: "pointer", textDecoration: p === page ? "underline" : "none", textUnderlineOffset: 6, textDecorationThickness: 2 }}>{p}</button>
          ))}
        </nav>
        {page === "Home" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: "32px 48px", alignItems: "end" }}>
            <div>
              <h2 style={title}>We draw things that last</h2>
              <p style={{ margin: "28px 0 0", maxWidth: 470, fontSize: 20, lineHeight: 1.45 }}>A studio of nine in a former boatyard. We make identities, websites and boxes for people who care how things are made.</p>
            </div>
            <div style={{ position: "relative", height: "min(56vh, 460px)", background: "#ff5b2e", borderRadius: 24 }}>
              <div style={{ position: "absolute", right: 0, bottom: 0, width: "46%", height: "46%", background: "#111113", borderRadius: "24px 0 24px 0" }} />
            </div>
          </div>
        ) : null}
        {page === "Work" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(46%, 300px), 1fr))", gap: "28px 16px" }}>
            {WORK.map(([name, color]) => (
              <div key={name}>
                <div style={{ height: "min(25vh, 220px)", background: color, borderRadius: 18 }} />
                <h3 style={{ margin: "12px 0 0", fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}>{name}</h3>
              </div>
            ))}
          </div>
        ) : null}
        {page === "Prices" ? (
          <>
            <h2 style={title}>What it costs</h2>
            <div style={{ marginTop: 40 }}>
              {COST.map(([a, b, c]) => (
                <div key={a} style={{ display: "grid", gridTemplateColumns: "2fr 1fr auto", gap: 12, padding: "18px 0", borderTop: "2px solid #111113", fontSize: "clamp(18px, 2.2vw, 28px)", letterSpacing: "-0.02em" }}>
                  <strong style={{ fontWeight: 600 }}>{a}</strong>
                  <span>{b}</span>
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </Rebuild>
  );
}

const DARK: typeof LOOK = { Home: { bg: "#111113", ink: "#f4f4f5" }, Work: { bg: "#0d4f38", ink: "#ffffff" }, Prices: { bg: "#d9d4ff", ink: "#111113" } };

export function RebuildDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      {v === "default" ? <Site /> : null}
      {v === "fast" ? <Site speed={1.7} /> : null}
      {v === "one" ? <Site color="#ff5b2e" look={{ ...LOOK, Work: { bg: "#111113", ink: "#ffffff" } }} /> : null}
      {v === "dark" ? <Site look={DARK} /> : null}
    </main>
  );
}
