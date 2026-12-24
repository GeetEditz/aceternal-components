"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Sentence, type SentenceSlot } from "@/registry/sentence/sentence";

const VARIANTS = ["default", "price", "small", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const o = (...l: string[]) => l.map((label) => ({ id: label, label }));
type Parts = (string | SentenceSlot)[];
const BOOKING: Parts = [
  "I would like a ", { id: "what", name: "What", options: o("table", "picnic", "cooking class", "birthday cake") },
  " for ", { id: "who", name: "How many", options: o("one", "two", "three", "four", "a crowd") },
  " on ", { id: "day", name: "Day", options: o("Thursday", "Friday", "Saturday", "Sunday") },
  " at ", { id: "time", name: "Time", options: o("noon", "five", "seven", "half past eight") },
  ", ", { id: "where", name: "Where", options: o("by the window", "in the garden", "close to the kitchen", "far from the music") },
  ".",
];
const START = { what: "table", who: "two", day: "Friday", time: "seven", where: "in the garden" };
const PLAN: Parts = [
  "We are ", { id: "team", name: "Team", options: o("two", "five", "twelve", "thirty") },
  " people, we need ", { id: "need", name: "Need", options: o("the basics", "everything") },
  " and we pay ", { id: "pay", name: "Payment", options: o("monthly", "yearly") }, ".",
];
const LIME = { color: "#c9f24b" };
const SEARCH: Parts = [
  "Show me ", { id: "size", name: "Size", options: o("small", "large", "very large"), ...LIME },
  " ", { id: "kind", name: "Kind", options: o("lamps", "chairs", "tables", "rugs"), ...LIME },
  " in ", { id: "tone", name: "Colour", options: o("any colour", "white", "green", "dark blue"), ...LIME },
  ", ", { id: "sort", name: "Order", options: o("newest first", "cheapest first"), ...LIME }, ".",
];
const WIDE = { width: "min(1120px, 100%)" };

function Plan() {
  const [value, setValue] = useState<Record<string, string>>({ team: "five", need: "everything", pay: "yearly" });
  const people = { two: 2, five: 5, twelve: 12, thirty: 30 }[value.team!] ?? 2;
  const price = Math.round(people * (value.need === "everything" ? 14 : 6) * (value.pay === "yearly" ? 0.8 : 1));
  return (
    <div style={WIDE}>
      <Sentence label="Your plan" parts={PLAN} value={value} onChange={setValue} />
      <p aria-live="polite" style={{ margin: "40px 0 0", fontSize: 24, letterSpacing: "-0.03em" }}>That is <strong>€{price}</strong> a month.</p>
    </div>
  );
}

export function SentenceDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Sentence label="Book" parts={BOOKING} defaultValue={START} style={WIDE} /> : null}
      {v === "price" ? <Plan /> : null}
      {v === "small" ? <Sentence label="Search" parts={SEARCH} defaultValue={{ kind: "chairs", tone: "green" }} style={{ ...WIDE, fontSize: "clamp(32px, 4vw, 52px)" }} /> : null}
      {v === "dark" ? <Sentence ink="#f4f4f5" paper="#09090b" label="Book" parts={BOOKING} defaultValue={START} style={WIDE} /> : null}
    </main>
  );
}
