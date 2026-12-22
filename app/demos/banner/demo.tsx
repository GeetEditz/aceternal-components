"use client";

import { useVariant } from "@/lib/use-variant";
import { Banner } from "@/registry/banner/banner";

const VARIANTS = ["default", "right", "blue", "slow"] as const;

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

export function BannerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ background: "#161411" }}>
      {v === "default" ? <Banner word="Opening night" fontFamily={SANS} from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#161411" ink="#f4f1ea" accent="#ff5b37" title={["Opening night", "Meet the makers"]} />} /> : null}
      {v === "right" ? <Banner word="Next up" direction="right" color="#ffd23f" fontFamily={SANS} from={<Start bg="#161411" ink="#f4f1ea" />} to={<Arrival bg="#efe9dc" ink="#161411" accent="#ff5b37" title={["The long table", "Saturday night"]} />} /> : null}
      {v === "blue" ? <Banner word="Chapter two" color="#2743d6" ink="#f4f1ea" fontFamily={SANS} from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#161411" ink="#f4f1ea" accent="#7f9bff" title={["Chapter two", "The workshop"]} />} /> : null}
      {v === "slow" ? <Banner word="Hello" length={1.8} fontFamily={SANS} from={<Start bg="#efe9dc" ink="#161411" />} to={<Arrival bg="#161411" ink="#f4f1ea" accent="#ff5b37" title={["Opening night", "Meet the makers"]} />} /> : null}
    </main>
  );
}
