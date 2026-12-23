"use client";

import { useVariant } from "@/lib/use-variant";
import { Fuse } from "@/registry/fuse/fuse";

const VARIANTS = ["default", "short", "dark", "long"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

function Arrival({ bg, ink, accent, title }: { bg: string; ink: string; accent: string; title: [string, string] }) {
  return (
    <div style={{ background: bg, color: ink, fontFamily: SANS }}>
      <div style={{ minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", padding: "0 24px" }}>
        <h2 style={{ margin: 0, fontSize: "clamp(2.6rem, 9vw, 8rem)", lineHeight: 0.88, fontWeight: 900, letterSpacing: "-0.05em", textTransform: "uppercase" }}>
          {title[0]}
          <br />
          <span style={{ color: accent }}>{title[1]}</span>
        </h2>
        <p style={{ margin: "28px 0 0", maxWidth: "40ch", opacity: 0.75 }}>Three evenings in the old tram depot. Doors at six, every night.</p>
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

export function FuseDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ background: "#0e0d0c" }}>
      {v === "default" ? <Fuse word="BOOM" fontFamily={SANS} to={<Arrival bg="#ff5b37" ink="#161411" accent="#fff8ee" title={["That woke", "you up"]} />} /> : null}
      {v === "short" ? <Fuse word="TNT" ink="#2743d6" fontFamily={SANS} to={<Arrival bg="#ffc53d" ink="#161411" accent="#2743d6" title={["Opening night", "Meet the makers"]} />} /> : null}
      {v === "dark" ? <Fuse word="BLAST" ink="#efe9dc" paper="#161411" flash="#d8361a" fontFamily={SANS} to={<Arrival bg="#ffc53d" ink="#161411" accent="#d8361a" title={["After dark", "Doors at six"]} />} /> : null}
      {v === "long" ? <Fuse word="COUNTDOWN" length={3.4} ink="#d8361a" flash="#fff8ee" fontFamily={SANS} to={<Arrival bg="#161411" ink="#efe9dc" accent="#ffc53d" title={["The long table", "Saturday night"]} />} /> : null}
    </main>
  );
}
