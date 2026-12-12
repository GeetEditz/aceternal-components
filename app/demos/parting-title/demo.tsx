"use client";

import { useVariant } from "@/lib/use-variant";
import { PartingTitle } from "@/registry/parting-title/parting-title";

const VARIANTS = ["default", "light", "night", "poster"] as const;

/* Drawn scenes, so the demo needs no image files. */
function Hills({ sky, sun, ridges, label }: { sky: [string, string, string]; sun: string; ridges: [string, string, string]; label: string }) {
  const id = `sky-${sun.slice(1)}`;
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" role="img" aria-label={label}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset=".55" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${id})`} />
      <circle cx="1090" cy="470" r="92" fill={sun} />
      <path d="M0 610 C 190 520 330 560 500 600 S 830 470 1010 560 S 1390 640 1600 540 V1000 H0Z" fill={ridges[0]} />
      <path d="M0 720 C 250 640 420 700 640 720 S 980 620 1200 700 S 1480 730 1600 680 V1000 H0Z" fill={ridges[1]} />
      <path d="M0 850 C 210 760 470 830 720 850 S 1130 760 1340 830 S 1530 860 1600 830 V1000 H0Z" fill={ridges[2]} />
    </svg>
  );
}

/* Any React can be the picture: here, a typeset poster. */
function Poster() {
  return (
    <div style={{ height: "100%", display: "grid", alignContent: "space-between", padding: "6%", background: "#e8481c", color: "#141414", letterSpacing: "-0.05em", lineHeight: 0.86 }}>
      <span style={{ fontSize: "7vw", fontWeight: 900 }}>Open studio</span>
      <span style={{ fontSize: "15vw", fontWeight: 900, justifySelf: "end" }}>14.03</span>
      <span style={{ fontSize: "3vw", fontWeight: 700, letterSpacing: "-0.02em" }}>Prints, proofs and coffee. Everyone welcome.</span>
    </div>
  );
}

export function PartingTitleDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const light = v === "light" || v === "poster";
  return (
    <main style={{ background: light ? "#f4f1ea" : "#000", color: light ? "#181613" : "#fff", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      {v === "default" ? (
        <PartingTitle before="Built for" after="the outdoors" caption="Field season 2026 · tents, packs and the people who carry them.">
          <Hills label="Layered hills at dusk" sky={["#1d2a44", "#c8745a", "#f2c58f"]} sun="#ffe4b8" ridges={["#8a5560", "#553a52", "#2b2338"]} />
        </PartingTitle>
      ) : null}
      {v === "light" ? (
        <PartingTitle before="A quieter" after="morning" caption="The spring collection, photographed at first light.">
          <Hills label="Pale green hills in the morning" sky={["#bcd3d6", "#e8e4cf", "#f7ecd0"]} sun="#ffffff" ridges={["#a9bfa0", "#728f79", "#3f5c4f"]} />
        </PartingTitle>
      ) : null}
      {v === "night" ? (
        <PartingTitle before="After" after="dark" length={2} margin={0} caption="Open until two, Thursday to Saturday.">
          <Hills label="Blue hills under a moon" sky={["#05060f", "#141a3d", "#37306b"]} sun="#e9ecff" ridges={["#1d2150", "#121536", "#080a1c"]} />
        </PartingTitle>
      ) : null}
      {v === "poster" ? (
        <PartingTitle before="Come" after="see us" margin={32}>
          <Poster />
        </PartingTitle>
      ) : null}
      <p style={{ margin: 0, padding: "18vh 8vw 30vh", textAlign: "center", opacity: 0.55, fontSize: 16 }}>And the page carries on from here.</p>
    </main>
  );
}
