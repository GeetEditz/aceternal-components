"use client";

import { useVariant } from "@/lib/use-variant";
import { Knockout } from "@/registry/knockout/knockout";

const VARIANTS = ["default", "dark", "dive", "long"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* The first screen of the next section is what the letters show, so it is a picture with no text on it. */
function Poster({ sky, sun }: { sky: string; sun: string }) {
  return (
    <div style={{ background: "#1b1030", color: "#f4f1ea", fontFamily: SANS }}>
      <div style={{ height: "100vh", background: `radial-gradient(circle at 68% 42%, ${sun} 0 11%, transparent 11.4%), ${sky}` }} />
      <div style={{ minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", padding: "0 24px" }}>
        <h2 style={{ margin: 0, fontSize: "clamp(2.6rem, 8vw, 7rem)", lineHeight: 0.88, fontWeight: 900, letterSpacing: "-0.05em", textTransform: "uppercase" }}>
          Come on in
          <br />
          <span style={{ color: sun }}>Doors at six</span>
        </h2>
        <p style={{ margin: "28px 0 0", maxWidth: "40ch", opacity: 0.6 }}>Three evenings in the old tram depot, every night this week.</p>
      </div>
    </div>
  );
}

const WARM = "linear-gradient(165deg, #ff5b37 0%, #c2307a 48%, #3b1a72 82%, #1b1030 100%)";
const COOL = "linear-gradient(165deg, #7fd1ff 0%, #3d6fe0 50%, #1b2a6b 85%, #0e1438 100%)";

export function KnockoutDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ background: "#0b0b0b" }}>
      {v === "default" ? <Knockout word="ENTER" fontFamily={SANS} to={<Poster sky={WARM} sun="#ffd23f" />} /> : null}
      {v === "dark" ? <Knockout word="OPEN" color="#161411" ink="#f4f1ea" fontFamily={SANS} to={<Poster sky={COOL} sun="#ffe9a8" />} /> : null}
      {v === "dive" ? <Knockout word="WORKS" dive={0} hint="Scroll to begin" fontFamily={SANS} to={<Poster sky={WARM} sun="#ffd23f" />} /> : null}
      {v === "long" ? <Knockout word="ENTER" length={2.2} hint="" fontFamily={SANS} to={<Poster sky={COOL} sun="#ffe9a8" />} /> : null}
    </main>
  );
}
