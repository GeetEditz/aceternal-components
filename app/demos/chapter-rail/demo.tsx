"use client";

import { useEffect, useState } from "react";

import { ChapterRail, type ChapterRailProps } from "@/registry/chapter-rail/chapter-rail";

const CHAPTERS = [
  { title: "Aceternal", heading: "Scroll down.", body: "Watch the right edge. Every section below has a title waiting in the corner." },
  { title: "Rise", heading: "Titles lift off.", body: "As a section arrives, its title leaves the list, stands upright and rides up the edge." },
  { title: "Curl", heading: "Then curl in.", body: "Near the top the letters turn one by one and land in the stack, newest on the bottom." },
  { title: "Jump", heading: "Click any title.", body: "Titles in either list jump to their section. Hover one to see it light up." },
  { title: "Ruler", heading: "Scrub the page.", body: "Drag the ruler on the far right to move through the page; the marker shows where you are." },
  { title: "The end", heading: "Make it yours.", body: "Colours, sizes, fonts and smoothness are all props. One command installs it." },
];

const SANS = { fontFamily: "var(--font-geist-sans)", monoFamily: "var(--font-geist-mono)" };

/* Each docs example opens this page with ?variant=<id>. */
const VARIANTS: Record<string, { props: ChapterRailProps; light?: boolean; serif?: boolean }> = {
  default: { props: SANS },
  light: { props: { ...SANS, color: "#111", blend: "normal" }, light: true },
  minimal: { props: { ...SANS, ruler: false, right: 40 } },
  serif: { props: { fontFamily: "Georgia, serif", fontWeight: 700, sizeLarge: 40, uppercase: false, monoFamily: "var(--font-geist-mono)" }, serif: true },
};

export function ChapterRailDemo() {
  const [variant, setVariant] = useState<string | null>(null);
  useEffect(() => {
    const v = new URLSearchParams(location.search).get("variant") ?? "default";
    setVariant(v in VARIANTS ? v : "default");
  }, []);
  if (!variant) return <div className="min-h-dvh bg-black" />;
  const v = VARIANTS[variant]!;

  return (
    <>
      <ChapterRail minWidth={640} top={28} {...v.props} />
      <main style={v.serif ? { fontFamily: "Georgia, serif" } : undefined}>
        {CHAPTERS.map((c, i) => {
          const dark = !v.light && i % 2 === 0;
          return (
            <section
              key={c.title}
              data-chapter={c.title}
              className={`flex min-h-[110vh] flex-col justify-center px-8 py-24 pr-[180px] sm:px-16 ${
                dark ? "bg-black text-white" : v.light && i % 2 ? "bg-neutral-100 text-black" : "bg-white text-black"
              }`}
            >
              <p className="font-mono text-xs tracking-[0.2em] uppercase opacity-50">
                {String(i + 1).padStart(2, "0")} / {c.title}
              </p>
              <h2 className="mt-4 text-[clamp(2.6rem,8vw,6.5rem)] leading-[0.92] font-black tracking-[-0.055em]">{c.heading}</h2>
              <p className="mt-6 max-w-[40ch] text-xl leading-[1.5] opacity-60">{c.body}</p>
            </section>
          );
        })}
      </main>
    </>
  );
}
