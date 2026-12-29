"use client";

import { useVariant } from "@/lib/use-variant";
import { Shelf, type ShelfItem } from "@/registry/shelf/shelf";
import { DemoMain } from "@/lib/demo-tile";

const VARIANTS = ["default", "middle", "low", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const more = (text: string, link: string) => (
  <>
    <p style={{ margin: "0 0 18px", maxWidth: 380, fontSize: 18 }}>{text}</p>
    <a href="#more" onClick={(e) => e.preventDefault()} style={{ display: "inline-flex", alignItems: "center", height: 46, padding: "0 18px", borderRadius: 14, background: "#111113", color: "#fff", textDecoration: "none", fontWeight: 550 }}>{link}</a>
  </>
);
const big = (n: string, color: string) => <span style={{ position: "absolute", right: 22, top: 74, fontSize: "clamp(110px, 15vw, 190px)", lineHeight: 1, fontWeight: 650, letterSpacing: "-0.07em", color, opacity: "var(--o)" }}>{n}</span>;
const ITEMS: ShelfItem[] = [
  { id: "a", title: "Brand identity", color: "#d9d4ff", back: big("6w", "#a99dff"), content: more("Name, logo, type and colour, with rules that people will really use.", "See three examples") },
  { id: "b", title: "Websites", color: "#c9f24b", back: big("8w", "#9fc71f"), content: more("Designed and built by the same people, so nothing gets lost on the way.", "See the work") },
  { id: "c", title: "Packaging", color: "#ff5b2e", back: big("5w", "#ff8d6b"), content: more("From the first cardboard model to the sheet at the printer.", "See the boxes") },
  { id: "d", title: "Exhibitions", color: "#9fd3ff", back: big("12w", "#5fb2f5"), content: more("Rooms that explain themselves, for museums and fairs.", "Walk through one") },
  { id: "e", title: "Workshops", color: "#ffd24a", back: big("2d", "#e8ae00"), content: more("Two days with your team, and a plan at the end.", "Pick a date") },
];
const DEEP = ["#2b2654", "#2c3a0c", "#5a1c0a", "#10344f"];
const DARK: ShelfItem[] = ["Brand identity", "Websites", "Packaging", "Exhibitions"].map((title, i) => ({ id: title, title, color: DEEP[i]!, ink: "#f4f4f5", content: <p style={{ margin: 0, maxWidth: 380, fontSize: 18 }}>{["Name, logo, type and colour, with rules that people will really use.", "Designed and built by the same people.", "From the first cardboard model to the sheet at the printer.", "Rooms that explain themselves, for museums and fairs."][i]}</p> }));
const WIDE = { maxWidth: 1080 };

export function ShelfDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <DemoMain style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Shelf label="What we do" items={ITEMS} style={WIDE} /> : null}
      {v === "middle" ? <Shelf defaultOpen={2} label="What we do" items={ITEMS} style={WIDE} /> : null}
      {v === "low" ? <Shelf height={300} radius={12} gap={4} label="What we do" items={ITEMS.map((t) => ({ ...t, back: undefined }))} style={WIDE} /> : null}
      {v === "dark" ? <Shelf label="What we do" items={DARK} style={WIDE} /> : null}
    </DemoMain>
  );
}
