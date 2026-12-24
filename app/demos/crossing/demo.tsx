"use client";

import { useVariant } from "@/lib/use-variant";
import { Crossing, type CrossingWord } from "@/registry/crossing/crossing";

const VARIANTS = ["default", "dark", "quick", "single"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";
const say = (big: string, text: string) => (
  <>
    <p style={{ margin: "0 0 10px", fontSize: "clamp(24px, 2.6vw, 38px)", lineHeight: 1.08, letterSpacing: "-0.035em", fontWeight: 600 }}>{big}</p>
    <p style={{ margin: 0 }}>{text}</p>
  </>
);
const STORY: CrossingWord[] = [
  { word: "Listen", color: "#ffd24a", content: say("First we say very little.", "Two days in your shop, your workshop or your inbox, until we know what the work is about.") },
  { word: "Sketch", color: "#ff5b2e", content: say("Then a hundred bad ideas.", "On paper, fast, and on the wall where you can see them. Three are worth keeping.") },
  { word: "Choose", color: "#1d3bff", ink: "#ffffff", content: say("One of them wins.", "You choose with us, and we write down why, so that nobody has to ask again.") },
  { word: "Shape", color: "#c9f24b", content: say("Now it gets exact.", "Letters, colours, corners and code, until there is nothing left to take away.") },
  { word: "Open", color: "#d9d4ff", content: say("And the doors open.", "We are there on the first day, and still there in the first year.") },
];

const DARK: CrossingWord[] = STORY.map((w) => ({ ...w, ink: w.word === "Choose" ? "#ffffff" : "#111113" }));
const MENU: CrossingWord[] = [
  { word: "Bread", color: "#ffd24a", content: say("Baked at five.", "Rye, wheat and one we are still trying out.") },
  { word: "Radish", color: "#ff8fb0", content: say("With salted butter.", "From the garden behind the kitchen.") },
  { word: "Salt", color: "#9fd3ff", content: say("From the coast.", "Two hours away, by train.") },
  { word: "Toast", color: "#ff5b2e", content: say("And a glass to finish.", "Stay as long as you like.") },
];
const THREE: CrossingWord[] = [
  { word: "Cut", color: "#111113", ink: "#ffffff", content: say("One sheet.", "Nothing is thrown away.") },
  { word: "Turn", color: "#111113", ink: "#ffffff", content: say("Four folds.", "In the order the paper likes.") },
  { word: "Rest", color: "#111113", ink: "#ffffff", content: say("One night.", "Under a heavy book.") },
];
const Last = ({ children }: { children: string }) => <p style={{ fontSize: "clamp(22px, 2.4vw, 34px)", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.15 }}>{children}</p>;

export function CrossingDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ fontFamily: SANS }}>
      {v === "default" ? <Crossing words={STORY} end={<Last>Five words, one way of working.</Last>} /> : null}
      {v === "dark" ? <Crossing ink="#f4f4f5" paper="#09090b" rest="#232327" words={DARK} /> : null}
      {v === "quick" ? <Crossing length={0.9} words={MENU} end={<Last>Open until eleven.</Last>} /> : null}
      {v === "single" ? <Crossing overview={false} paper="#c9f24b" rest="#b3da3a" words={THREE} /> : null}
    </main>
  );
}
