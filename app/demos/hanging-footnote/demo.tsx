"use client";

import { useVariant } from "@/lib/use-variant";
import { HangingFootnote } from "@/registry/hanging-footnote/hanging-footnote";

const VARIANTS = ["default", "card", "long", "marker"] as const;
const SERIF = { fontFamily: "Georgia, 'Times New Roman', serif" };

export function HangingFootnoteDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return <div className="min-h-dvh bg-[#f4f1ea]" />;
  const dark = v === "card";
  const note = (n: string, text: string) => {
    if (v === "card")
      return (
        <HangingFootnote note={text} cardStyle={{ background: "#f4ead8", color: "#2b2118" }} threadColor="#f4ead8">
          {n}
        </HangingFootnote>
      );
    if (v === "long")
      return (
        <HangingFootnote note={text} length={90} width={320} swing={1.8}>
          {n}
        </HangingFootnote>
      );
    if (v === "marker")
      return (
        <HangingFootnote note={text} markerStyle={{ background: "#e5484d", borderColor: "#e5484d", color: "#fff" }}>
          *
        </HangingFootnote>
      );
    return <HangingFootnote note={text}>{n}</HangingFootnote>;
  };
  return (
    <main className={`min-h-dvh px-6 pt-20 pb-[50vh] sm:px-16 ${dark ? "bg-[#17130f] text-[#efe6d6]" : "bg-[#f4f1ea] text-neutral-900"}`}>
      <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">Hover a note, then move the mouse</p>
      <h1 className="mt-4 max-w-[16ch] text-[clamp(2.4rem,6vw,4.4rem)] leading-[0.95] font-black tracking-[-0.05em]">Keeping time.</h1>
      <div className="mt-10 max-w-[62ch] space-y-7 text-[1.3rem] leading-[1.8]" style={SERIF}>
        <p>
          The first mechanical clocks had no minute hand
          {note("1", "Minute hands only became common in the late 1600s, once pendulums made clocks accurate enough for them to mean something.")}{" "}
          and many struck only the hours, for towns that kept time by the bell.
        </p>
        <p>
          Galileo is said to have timed a swinging lamp in Pisa cathedral against his pulse
          {note("2", "The story comes from his student Viviani, decades later: a good story rather than a record.")}, and found it kept the same
          beat whatever the width of its swing.
        </p>
      </div>
    </main>
  );
}
