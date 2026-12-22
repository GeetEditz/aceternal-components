"use client";

import { useVariant } from "@/lib/use-variant";
import { Stairs } from "@/registry/stairs/stairs";

const VARIANTS = ["default", "right", "fine", "slow"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

function Start({ bg, ink }: { bg: string; ink: string }) {
  return (
    <div style={{ height: "100%", display: "grid", placeContent: "center", justifyItems: "center", gap: 28, background: bg, color: ink, fontFamily: SANS }}>
      <h2 style={{ margin: 0, fontSize: "clamp(3rem, 11vw, 9rem)", lineHeight: 0.86, fontWeight: 900, letterSpacing: "-0.055em" }}>Scroll down</h2>
      <span aria-hidden style={{ fontSize: 36 }}>↓</span>
    </div>
  );
}

function Arrival({ bg, ink, accent, title }: { bg: string; ink: string; accent: string; title: [string, string] }) {
  return (
    <div style={{ background: bg, color: ink, fontFamily: SANS }}>
      <div style={{ minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", padding: "0 24px" }}>
        <h2 style={{ margin: 0, fontSize: "clamp(2.6rem, 8vw, 7rem)", lineHeight: 0.88, fontWeight: 900, letterSpacing: "-0.05em", textTransform: "uppercase" }}>
          {title[0]}
          <br />
          <span style={{ color: accent }}>{title[1]}</span>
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

export function StairsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const dark = <Start bg="#161411" ink="#f4f1ea" />;
  const light = <Arrival bg="#efe9dc" ink="#161411" accent="#ff5b37" title={["The long table", "Saturday night"]} />;
  return (
    <main style={{ background: "#efe9dc" }}>
      {v === "default" ? <Stairs from={dark} to={light} /> : null}
      {v === "right" ? <Stairs corner="tr" steps={5} accent="#ffd23f" cap={14} from={<Start bg="#2743d6" ink="#f4f1ea" />} to={light} /> : null}
      {v === "fine" ? <Stairs corner="br" steps={16} cap={6} spread={0.9} from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#161411" ink="#f4f1ea" accent="#ff5b37" title={["Opening night", "Meet the makers"]} />} /> : null}
      {v === "slow" ? <Stairs corner="tl" steps={10} spread={0.25} length={1.5} from={dark} to={light} /> : null}
    </main>
  );
}
