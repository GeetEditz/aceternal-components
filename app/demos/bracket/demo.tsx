"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Bracket, type BracketProps } from "@/registry/bracket/bracket";

const BASE: BracketProps = {
  entries: [
    { id: "a", name: "Quiet", text: "Sleep under a roof of pine needles." },
    { id: "b", name: "Funny", text: "The only hotel with a waiting list of owls." },
    { id: "c", name: "Plain", text: "Nine cabins in a forest. No signal." },
    { id: "d", name: "Bold", text: "Get lost. We keep the soup warm." },
    { id: "e", name: "Poetic", text: "Where the dark is still dark." },
    { id: "f", name: "Exact", text: "Nine cabins, 40 minutes from Tartu." },
    { id: "g", name: "Warm", text: "Come in, your boots can stay outside." },
    { id: "h", name: "Short", text: "Nothing, nicely done." },
  ],
  matches: [
    { winner: "a", why: "Quiet says what a night there feels like. Funny is only about the owls." },
    { winner: "d", why: "Both are honest, but Bold makes you want to go." },
    { winner: "e", why: "Poetic stays in your head. Exact belongs on the page with directions." },
    { winner: "h", why: "Short needs three words for the whole idea." },
    { winner: "d", why: "Bold has a promise in it: you will be looked after." },
    { winner: "h", why: "Short is easier to say to a friend." },
    { winner: "d", why: "Bold tells a small story, and it fits on a sign." },
  ],
};
const VARIANTS = ["default", "dark", "still", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", still: "#ffffff", warm: "#f4ecdc" };

export function BracketDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: BracketProps = v === "dark" ? { ...BASE, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "still" ? { ...BASE, seconds: 0 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Bracket key={v + n} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
