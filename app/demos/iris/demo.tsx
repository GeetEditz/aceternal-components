"use client";

import { useVariant } from "@/lib/use-variant";
import { Iris } from "@/registry/iris/iris";

const VARIANTS = ["default", "eight", "slow", "light"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* The screen you leave: plain, so the blades are what you watch. */
function Start({ bg, ink }: { bg: string; ink: string }) {
  return (
    <div style={{ height: "100%", display: "grid", placeContent: "center", justifyItems: "center", gap: 28, background: bg, color: ink, fontFamily: SANS }}>
      <style>{`@keyframes iris-nudge{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}`}</style>
      <h2 style={{ margin: 0, fontSize: "clamp(3rem, 11vw, 9rem)", lineHeight: 0.86, fontWeight: 900, letterSpacing: "-0.055em" }}>Scroll down</h2>
      <span aria-hidden style={{ fontSize: 36, animation: "iris-nudge 1.8s ease-in-out infinite" }}>↓</span>
    </div>
  );
}

/* The section you arrive in: taller than the screen, so it scrolls on after the iris opens. */
function Arrival({ bg, ink, accent }: { bg: string; ink: string; accent: string }) {
  return (
    <div style={{ background: bg, color: ink, fontFamily: SANS }}>
      <div style={{ minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", padding: "0 24px" }}>
        <h2 style={{ margin: 0, fontSize: "clamp(2.4rem, 7vw, 6.2rem)", lineHeight: 0.88, fontWeight: 900, letterSpacing: "-0.05em" }}>
          OPENING NIGHT
          <br />
          <span style={{ color: accent }}>MEET THE MAKERS</span>
        </h2>
        <p style={{ margin: "28px 0 0", maxWidth: "40ch", opacity: 0.6 }}>Three evenings in the old tram depot. Doors at six, every night.</p>
      </div>
      <div style={{ maxWidth: 880, margin: "0 auto", padding: "0 24px 140px" }}>
        {["Thursday · Opening night", "Friday · Letterpress workshop", "Saturday · The long table"].map((d) => (
          <div key={d} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: `1px solid ${ink}26`, padding: "30px 0" }}>
            <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>{d}</span>
            <span style={{ fontSize: 12, letterSpacing: "0.14em", opacity: 0.5 }}>18:00</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function IrisDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ background: v === "light" ? "#f4f1ea" : "#fff8ee" }}>
      {v === "default" ? <Iris from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#fff8ee" ink="#161411" accent="#ff5b37" />} /> : null}
      {v === "eight" ? <Iris blades={8} turn={45} colors={["#1d2a6b", "#26357f"]} seam="rgba(255,255,255,.2)" from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#fff8ee" ink="#161411" accent="#1d2a6b" />} /> : null}
      {v === "slow" ? <Iris blades={5} length={1.4} turn={180} from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#fff8ee" ink="#161411" accent="#ff5b37" />} /> : null}
      {v === "light" ? <Iris colors={["#e8e2d3", "#f4f0e6"]} seam="rgba(0,0,0,.14)" from={<Start bg="#161411" ink="#f4f1ea" />} to={<Arrival bg="#161411" ink="#f4f1ea" accent="#ff7a45" />} /> : null}
    </main>
  );
}
