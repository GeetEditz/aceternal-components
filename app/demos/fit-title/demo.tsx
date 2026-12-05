"use client";

import { useVariant } from "@/lib/use-variant";
import { FitTitle } from "@/registry/fit-title/fit-title";

const VARIANTS = ["default", "light", "still", "mono"] as const;

export function FitTitleDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const light = v === "light";
  return (
    <main style={{ minHeight: "220vh", background: light ? "#efece6" : "#000", color: light ? "#141414" : "#fff", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <section style={{ padding: "18vh 5vw 0" }}>
        <p style={{ margin: 0, font: "500 12px/1 var(--font-geist-mono), monospace", letterSpacing: ".18em", textTransform: "uppercase", opacity: 0.5 }}>
          {v === "still" ? "Fits the width · no motion" : "Move your cursor across it, then scroll"}
        </p>
        {v === "default" ? <FitTitle text="Aceternal" style={{ marginTop: 24 }} /> : null}
        {v === "light" ? <FitTitle text="Components that move." stretch={0.4} squash={0.45} fontWeight={800} style={{ marginTop: 24 }} /> : null}
        {v === "still" ? <FitTitle text="Studio North" stretch={0} squash={1} intro={false} style={{ marginTop: 24 }} /> : null}
        {v === "mono" ? (
          <FitTitle text="index.tsx" fontFamily="var(--font-geist-mono), monospace" fontWeight={700} letterSpacing={-0.08} color="#d4ff3a" style={{ marginTop: 24 }} />
        ) : null}
        <p style={{ marginTop: 32, maxWidth: "46ch", fontSize: 18, lineHeight: 1.5, opacity: 0.6 }}>
          The headline is sized to fill its container exactly, at any screen width.
        </p>
      </section>
    </main>
  );
}
