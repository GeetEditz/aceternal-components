"use client";

import { Poster } from "@/lib/demo-art";
import { useVariant } from "@/lib/use-variant";
import { Trivision } from "@/registry/trivision/trivision";
import { DemoMain } from "@/lib/demo-tile";

const VARIANTS = ["default", "fine", "manual", "type"] as const;

const POSTERS = [
  <Poster key="a" bg="#e8481c" ink="#161110" accent="#ffd9a0" word="Summer" note="Open air cinema · June to August" shape="sun" />,
  <Poster key="b" bg="#14241c" ink="#e9f2df" accent="#9bd17a" word="Market" note="Every Saturday under the viaduct" shape="bars" />,
  <Poster key="c" bg="#e9e3d6" ink="#1c2a6b" accent="#1c2a6b" word="Archive" note="Forty years of the print room" shape="arch" />,
];
const NAMES = ["Summer cinema", "Saturday market", "The archive"];

/* Faces can be any React: here, plain type. */
const word = (text: string, bg: string, ink: string) => (
  <div style={{ height: "100%", display: "grid", placeItems: "center", background: bg, color: ink, fontSize: "14vw", fontWeight: 900, letterSpacing: "-0.06em" }}>{text}</div>
);
const WORDS = [word("Design.", "#f4f1ea", "#181613"), word("Build.", "#2743d6", "#fff"), word("Ship.", "#181613", "#ffb224")];

export function TrivisionDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <DemoMain style={{ minHeight: "100vh", display: "grid", alignContent: "center", padding: "24px 6vw", background: "#000", color: "#fff", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      {v === "default" ? <Trivision faces={POSTERS} labels={NAMES} /> : null}
      {v === "fine" ? <Trivision faces={POSTERS} labels={NAMES} slats={34} duration={650} stagger={24} interval={3000} /> : null}
      {v === "manual" ? <Trivision faces={POSTERS} labels={NAMES} slats={9} interval={0} duration={1100} stagger={90} /> : null}
      {v === "type" ? <Trivision faces={WORDS} labels={["Design", "Build", "Ship"]} ratio={21 / 9} interval={2600} controls={false} /> : null}
    </DemoMain>
  );
}
