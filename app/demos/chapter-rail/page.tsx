import type { Metadata } from "next";

import { ChapterRail } from "@/registry/chapter-rail/chapter-rail";

export const metadata: Metadata = { title: "Chapter Rail demo", robots: { index: false } };

const CHAPTERS = [
  { title: "Welcome", dark: true, heading: "Scroll down.", body: "Watch the right edge. Every section below has a title waiting in the corner." },
  { title: "Rise", dark: false, heading: "Titles lift off.", body: "As a section arrives, its title leaves the list, stands upright and rides up the edge." },
  { title: "Curl", dark: true, heading: "Then curl in.", body: "Near the top the letters turn one by one and land in the stack, newest on the bottom." },
  { title: "Jump", dark: false, heading: "Click any title.", body: "Titles in either list jump to their section. Hover one to see it light up." },
  { title: "Ruler", dark: true, heading: "Scrub the page.", body: "Drag the ruler on the far right to move through the page; the marker shows where you are." },
  { title: "The end", dark: false, heading: "Make it yours.", body: "Colours, sizes, fonts and smoothness are all props. One command installs it." },
];

export default function ChapterRailDemo() {
  return (
    <>
      <ChapterRail minWidth={640} top={28} fontFamily="var(--font-geist-sans)" monoFamily="var(--font-geist-mono)" />
      <main>
        {CHAPTERS.map((c, i) => (
          <section
            key={c.title}
            data-chapter={c.title}
            className={`flex min-h-[110vh] flex-col justify-center px-8 py-24 pr-[180px] sm:px-16 ${c.dark ? "bg-black text-white" : "bg-white text-black"}`}
          >
            <p className="font-mono text-xs tracking-[0.2em] uppercase opacity-50">
              {String(i + 1).padStart(2, "0")} / {c.title}
            </p>
            <h2 className="mt-4 text-[clamp(2.6rem,8vw,6.5rem)] leading-[0.92] font-black tracking-[-0.055em]">{c.heading}</h2>
            <p className="mt-6 max-w-[40ch] text-xl leading-[1.5] opacity-60">{c.body}</p>
          </section>
        ))}
      </main>
    </>
  );
}
