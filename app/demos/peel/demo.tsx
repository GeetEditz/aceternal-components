"use client";

import { useVariant } from "@/lib/use-variant";
import { Peel } from "@/registry/peel/peel";

const VARIANTS = ["default", "left", "dark", "slow"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

function Start({ bg, ink }: { bg: string; ink: string }) {
  return (
    <div style={{ height: "100%", display: "grid", placeContent: "center", justifyItems: "center", gap: 28, background: bg, color: ink, fontFamily: SANS }}>
      <h2 style={{ margin: 0, fontSize: "clamp(3rem, 11vw, 9rem)", lineHeight: 0.86, fontWeight: 900, letterSpacing: "-0.055em" }}>Scroll down</h2>
      <span aria-hidden style={{ fontSize: 36 }}>↓</span>
    </div>
  );
}

function Arrival({ bg, ink, accent }: { bg: string; ink: string; accent: string }) {
  return (
    <div style={{ background: bg, color: ink, fontFamily: SANS }}>
      <div style={{ minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", padding: "0 24px" }}>
        <h2 style={{ margin: 0, fontSize: "clamp(2.6rem, 8vw, 7rem)", lineHeight: 0.88, fontWeight: 900, letterSpacing: "-0.05em", textTransform: "uppercase" }}>
          Opening night
          <br />
          <span style={{ color: accent }}>Meet the makers</span>
        </h2>
        <p style={{ margin: "28px 0 0", maxWidth: "40ch", opacity: 0.7 }}>Three evenings in the old tram depot. Doors at six, every night.</p>
      </div>
      <div style={{ maxWidth: 880, margin: "0 auto", padding: "0 24px 140px" }}>
        {["Thursday · Opening night", "Friday · Letterpress workshop", "Saturday · The long table"].map((d) => (
          <div key={d} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: `1px solid ${ink}26`, padding: "30px 0" }}>
            <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>{d}</span>
            <span style={{ fontSize: 12, letterSpacing: "0.14em", opacity: 0.6 }}>18:00</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PeelDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ background: "#ff5b37" }}>
      {v === "default" ? <Peel back="#e3dccb" from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#ff5b37" ink="#161411" accent="#fff8ee" />} /> : null}
      {v === "left" ? <Peel corner="tl" back="#e3dccb" from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#1d2a6b" ink="#f4f1ea" accent="#ffd23f" />} /> : null}
      {v === "dark" ? <Peel corner="bl" back="#2a2723" from={<Start bg="#161411" ink="#f4f1ea" />} to={<Arrival bg="#efe9dc" ink="#161411" accent="#ff5b37" />} /> : null}
      {v === "slow" ? <Peel corner="tr" length={1.7} shadow={0.9} back="#e3dccb" from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#ff5b37" ink="#161411" accent="#fff8ee" />} /> : null}
    </main>
  );
}
