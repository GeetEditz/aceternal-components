"use client";

import { useVariant } from "@/lib/use-variant";
import { RippleWipe } from "@/registry/ripple-wipe/ripple-wipe";

const VARIANTS = ["default", "centre", "fine", "dark"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* The screen you leave: kept plain, so the ripple is what you watch. */
function Start({ bg, ink }: { bg: string; ink: string }) {
  return (
    <div style={{ height: "100%", display: "grid", placeContent: "center", justifyItems: "center", gap: 28, background: bg, color: ink, fontFamily: SANS }}>
      <style>{`@keyframes rw-nudge{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}`}</style>
      <h2 style={{ margin: 0, fontSize: "clamp(3rem, 11vw, 9rem)", lineHeight: 0.86, fontWeight: 900, letterSpacing: "-0.055em" }}>Scroll down</h2>
      <span aria-hidden style={{ fontSize: 36, animation: "rw-nudge 1.8s ease-in-out infinite" }}>↓</span>
    </div>
  );
}

/* The section you arrive in: taller than the screen, so it scrolls on after the ripple. */
function Programme({ bg, ink, accent }: { bg: string; ink: string; accent: string }) {
  return (
    <div style={{ background: bg, color: ink, fontFamily: SANS }}>
      <div style={{ minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", padding: "0 24px" }}>
        <h2 style={{ margin: 0, fontSize: "clamp(2.4rem, 7vw, 6.2rem)", lineHeight: 0.88, fontWeight: 900, letterSpacing: "-0.05em" }}>
          OPENING NIGHT
          <br />
          MEET THE MAKERS
          <br />
          <span style={{ color: accent }}>PRESS DEMONSTRATION</span>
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

export function RippleWipeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ background: v === "dark" ? "#0b0b0b" : "#fff8ee" }}>
      {v === "default" ? <RippleWipe from={<Start bg="#efe9dc" ink="#161411" />} to={<Programme bg="#fff8ee" ink="#161411" accent="#ff5b37" />} /> : null}
      {v === "centre" ? (
        <RippleWipe
          origin={0.5}
          band={0.05}
          rings={["#1d2a6b", "#cfe3a3", "#fff8ee", "#143d36", "#ffd9a8"]}
          from={<Start bg="#efe9dc" ink="#161411" />}
          to={<Programme bg="#fff8ee" ink="#161411" accent="#1d2a6b" />}
        />
      ) : null}
      {v === "fine" ? (
        <RippleWipe
          band={0.032}
          length={0.9}
          rings={["#161411", "#ff5b37", "#161411", "#ff5b37", "#161411", "#ff5b37", "#161411", "#ff5b37", "#161411", "#ff5b37"]}
          from={<Start bg="#efe9dc" ink="#161411" />}
          to={<Programme bg="#efe9dc" ink="#161411" accent="#ff5b37" />}
        />
      ) : null}
      {v === "dark" ? (
        <RippleWipe
          rings={["#f4f1ea", "#3a3a3a", "#f4f1ea", "#3a3a3a", "#f4f1ea"]}
          from={<Start bg="#0b0b0b" ink="#f4f1ea" />}
          to={<Programme bg="#f4f1ea" ink="#0b0b0b" accent="#6a5cff" />}
        />
      ) : null}
    </main>
  );
}
