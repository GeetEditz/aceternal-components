"use client";

import { useVariant } from "@/lib/use-variant";
import { Flythrough } from "@/registry/flythrough/flythrough";

const VARIANTS = ["default", "light", "quick", "many"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const STEPS = [
  { word: "Listen", note: "A week of calls, until we can say your business back to you." },
  { word: "Sketch", note: "Pencil lines first, so you see honest options." },
  { word: "Build", note: "A working page you can scroll and click." },
  { word: "Break", note: "Slow phones, tiny screens, keyboards only." },
  { word: "Ship", note: "Launch is the start. We stay on." },
];
const MANY = ["Paper", "Ink", "Press", "Fold", "Trim", "Bind", "Stack", "Send"].map((word) => ({ word }));

export function FlythroughDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const light = v === "light";
  return (
    <main style={{ background: light ? "#efe9dc" : "#0b0b0b", color: light ? "#161411" : "#f4f1ea", fontFamily: SANS }}>
      {v === "default" ? <Flythrough items={STEPS} accent="#ff7a45" /> : null}
      {v === "light" ? <Flythrough items={STEPS} accent="#2743d6" /> : null}
      {v === "quick" ? <Flythrough items={STEPS} per={0.5} size="clamp(3rem, 12vw, 11rem)" accent="#8f7bff" /> : null}
      {v === "many" ? <Flythrough items={MANY} per={0.6} accent="#ffd23f" /> : null}
    </main>
  );
}
