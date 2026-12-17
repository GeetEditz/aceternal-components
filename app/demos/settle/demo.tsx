"use client";

import { useVariant } from "@/lib/use-variant";
import { Settle } from "@/registry/settle/settle";

const VARIANTS = ["default", "dark", "two", "words"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

export function SettleDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const dark = v === "dark";
  return (
    <main style={{ background: dark ? "#0b0b0b" : "#efe9dc", color: dark ? "#f4f1ea" : "#161411", fontFamily: SANS, minHeight: "100vh" }}>
      {v === "default" ? <Settle lines={["We make", "websites that", "feel alive"]} accent="#ff5b37" /> : null}
      {v === "dark" ? <Settle lines={["Slow", "down", "and look"]} accent="#ffd23f" /> : null}
      {v === "two" ? <Settle lines={["Open", "late"]} accentLine={0} accent="#2743d6" length={1.1} /> : null}
      {v === "words" ? <Settle lines={["Made by", "hand"]} filler={["Folded", "Pressed", "Stitched", "Glued", "Cut", "Bound"]} accent="#ff5b37" /> : null}
    </main>
  );
}
