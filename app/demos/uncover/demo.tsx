"use client";

import { useVariant } from "@/lib/use-variant";
import { Uncover } from "@/registry/uncover/uncover";

const VARIANTS = ["default", "light", "long", "short"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

function Page({ bg, ink }: { bg: string; ink: string }) {
  return (
    <div style={{ background: bg, color: ink, padding: "26vh 24px", textAlign: "center", fontFamily: SANS }}>
      <h2 style={{ margin: 0, fontSize: "clamp(2.6rem, 8vw, 7rem)", lineHeight: 0.88, fontWeight: 900, letterSpacing: "-0.05em", textTransform: "uppercase" }}>
        That is
        <br />
        the page
      </h2>
      <p style={{ margin: "24px auto 0", maxWidth: "40ch", opacity: 0.6 }}>Keep scrolling. The page lifts away and the footer is waiting underneath.</p>
    </div>
  );
}

function Links({ ink }: { ink: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", fontSize: 14, gap: 24, flexWrap: "wrap", color: ink }}>
      <span style={{ opacity: 0.6 }}>hello@printroom.example</span>
      <span style={{ display: "flex", gap: 24 }}>
        <span>Instagram</span>
        <span>Newsletter</span>
        <span>Visit</span>
      </span>
    </div>
  );
}

export function UncoverDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ fontFamily: SANS }}>
      {v === "default" ? (
        <Uncover word="Hello" accent="#ff5b37" fontFamily={SANS} reveal={<Links ink="#f4f1ea" />}>
          <Page bg="#f4f1ea" ink="#161411" />
        </Uncover>
      ) : null}
      {v === "light" ? (
        <Uncover word="Thanks" background="#f4f1ea" color="#161411" pageBackground="#161411" accent="#2743d6" fontFamily={SANS} reveal={<Links ink="#161411" />}>
          <Page bg="#161411" ink="#f4f1ea" />
        </Uncover>
      ) : null}
      {v === "long" ? (
        <Uncover word="Aceternal" background="#ff5b37" color="#161411" accent="#fff8ee" fontFamily={SANS} reveal={<Links ink="#161411" />}>
          <Page bg="#f4f1ea" ink="#161411" />
        </Uncover>
      ) : null}
      {v === "short" ? (
        <Uncover word="Hi" height="70vh" background="#1d2a6b" color="#f4f1ea" accent="#ffd23f" fontFamily={SANS}>
          <Page bg="#f4f1ea" ink="#161411" />
        </Uncover>
      ) : null}
    </main>
  );
}
