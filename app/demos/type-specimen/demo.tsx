"use client";

import { useVariant } from "@/lib/use-variant";
import { TypeSpecimen } from "@/registry/type-specimen/type-specimen";

const VARIANTS = ["default", "serif", "always", "dark"] as const;

export function TypeSpecimenDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return <div className="min-h-dvh bg-[#f6f5f1]" />;
  const dark = v === "dark";
  return (
    <main className={`grid min-h-dvh place-items-center overflow-hidden px-6 ${dark ? "bg-[#0c0c0c] text-[#f5f5f5]" : "bg-[#f6f5f1] text-neutral-900"}`}>
      <div className="grid justify-items-center gap-8">
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">{v === "always" ? "Specimen" : "Hover the word, then move along it"}</p>
        {v === "serif" ? (
          <TypeSpecimen guide="#2563eb" accent="#2563eb" className="text-[clamp(4rem,13vw,9rem)]" style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}>
            Quietly
          </TypeSpecimen>
        ) : v === "always" ? (
          <TypeSpecimen show="always" className="text-[clamp(4rem,13vw,9rem)] font-black tracking-[-0.05em]">
            Hamburg
          </TypeSpecimen>
        ) : dark ? (
          <TypeSpecimen guide="#f5a524" accent="#f5a524" className="text-[clamp(4rem,13vw,9rem)] font-black tracking-[-0.05em]">
            Aperture
          </TypeSpecimen>
        ) : (
          <TypeSpecimen className="text-[clamp(4rem,13vw,9rem)] font-black tracking-[-0.05em]">Typeset</TypeSpecimen>
        )}
      </div>
    </main>
  );
}
