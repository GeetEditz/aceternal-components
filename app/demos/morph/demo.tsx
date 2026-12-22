"use client";

import { useVariant } from "@/lib/use-variant";
import { Morph } from "@/registry/morph/morph";

const VARIANTS = ["default", "dark", "coral", "pair"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

export function MorphDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ background: "#efe9dc", fontFamily: SANS }}>
      {v === "default" ? <Morph words={["DESIGN", "BUILD", "SHIP"]} fontFamily={SANS} /> : null}
      {v === "dark" ? <Morph words={["NIGHT", "DAWN"]} ink="#efe9dc" paper="#161411" fontFamily={SANS} /> : null}
      {v === "coral" ? <Morph words={["WARM", "COOL", "WARM"]} ink="#ff5b37" paper="#161411" length={1.1} fontFamily={SANS} /> : null}
      {v === "pair" ? <Morph words={["BEFORE", "AFTER"]} ink="#2743d6" paper="#efe9dc" length={2} fontFamily={SANS} /> : null}
    </main>
  );
}
