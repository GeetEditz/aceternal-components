"use client";

import { useVariant } from "@/lib/use-variant";
import { RunningHead } from "@/registry/running-head/running-head";

const VARIANTS = ["default", "dark", "navbar", "always"] as const;

const SECTIONS = [
  { t: "Opening", h: "The workshop at the end of the lane.", b: "Scroll down. Once you're past this opening, a running head slides in at the top, the way a book leaves it off its first page." },
  { t: "The bench", h: "Everything within reach.", b: "Watch the title and the folio roll over as each section takes over. The hairline under the bar fills as you read." },
  { t: "Materials", h: "Steel, brass and leather.", b: "Scroll back up and the roll runs the other way: titles drop in from above." },
  { t: "Process", h: "Slow, then slower.", b: "Click the section title in the bar to open the contents, then jump to any section." },
  { t: "Finishing", h: "The last ten percent.", b: "Every colour and the distance from the top are props, so it fits light and dark pages, with or without a navbar." },
  { t: "Colophon", h: "Set in Geist.", b: "That's the end. Use the contents to go back to the start." },
];

export function RunningHeadDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return <div className="min-h-dvh bg-[#f6f5f1]" />;
  const dark = v === "dark";
  return (
    <div className={dark ? "bg-[#0c0c0c] text-[#f5f5f5]" : "bg-[#f6f5f1] text-neutral-900"}>
      {v === "navbar" ? (
        <nav className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between bg-neutral-900 px-6 text-sm font-semibold text-white">
          <span>Your navbar</span>
          <span className="font-mono text-xs opacity-60">56px tall</span>
        </nav>
      ) : null}
      <RunningHead
        title={v === "always" ? "Handbook" : "The Quarterly"}
        top={v === "navbar" ? 56 : 0}
        showAfter={v === "always" ? 0 : 0.7}
        fontFamily="var(--font-geist-sans)"
        monoFamily="var(--font-geist-mono)"
        {...(dark ? { color: "#f5f5f5", background: "rgba(12,12,12,0.72)", rule: "rgba(255,255,255,0.14)", progress: "#f5f5f5" } : {})}
      />
      {SECTIONS.map((s, i) => (
        <section key={s.t} data-chapter={s.t} className={`flex min-h-[105vh] flex-col justify-center px-8 sm:px-16 ${i ? "border-t border-current/10" : ""}`}>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">
            {String(i + 1).padStart(2, "0")} · {s.t}
          </p>
          <h2 className="mt-4 max-w-[18ch] text-[clamp(2.2rem,6vw,4.6rem)] leading-[0.95] font-black tracking-[-0.05em]">{s.h}</h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-[1.6] opacity-60">{s.b}</p>
        </section>
      ))}
    </div>
  );
}
