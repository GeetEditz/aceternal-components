"use client";

import { useVariant } from "@/lib/use-variant";
import { RollText } from "@/registry/roll-text/roll-text";

const VARIANTS = ["default", "drum", "swap", "small"] as const;

export function RollTextDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return <div className="min-h-dvh bg-[#0d0d0d]" />;
  const link = "w-fit text-white";
  return (
    <main className="flex min-h-dvh flex-col items-start justify-center gap-6 bg-[#0d0d0d] px-[10vw] text-[clamp(2rem,6vw,4rem)] font-bold tracking-[-0.04em]">
      {v === "default"
        ? ["Work", "About", "Journal", "Contact"].map((w) => (
            <a key={w} href="#" onClick={(e) => e.preventDefault()} className={link}>
              <RollText text={w} />
            </a>
          ))
        : null}
      {v === "drum"
        ? ["Components", "Templates", "Changelog"].map((w) => (
            <a key={w} href="#" onClick={(e) => e.preventDefault()} className={link}>
              <RollText variant="drum" text={w} stagger={34} duration={620} />
            </a>
          ))
        : null}
      {v === "swap" ? (
        <>
          <a href="#" onClick={(e) => e.preventDefault()} className={link}>
            <RollText text="Get in touch" to="Say hello →" toColor="#7dd3fc" />
          </a>
          <a href="#" onClick={(e) => e.preventDefault()} className={link}>
            <RollText variant="drum" text="View work" to="Open case ↗" toColor="#fca5a5" />
          </a>
        </>
      ) : null}
      {v === "small" ? (
        <div className="flex flex-wrap gap-8 font-mono text-sm font-medium tracking-[0.2em] uppercase">
          {["Index", "Archive", "Read the docs"].map((w) => (
            <a key={w} href="#" onClick={(e) => e.preventDefault()} className={link}>
              <RollText text={w} stagger={20} duration={420} />
            </a>
          ))}
          <button type="button" className="rounded-full bg-white px-4 py-2 text-black">
            <RollText text="Subscribe" to="Thank you" stagger={22} />
          </button>
        </div>
      ) : null}
    </main>
  );
}
