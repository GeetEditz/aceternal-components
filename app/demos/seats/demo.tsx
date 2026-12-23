"use client";

import { useVariant } from "@/lib/use-variant";
import { Seats } from "@/registry/seats/seats";

const VARIANTS = ["default", "cinema", "bus", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const HALL = ["bbbb aaaaaa bbbb", "bbbb aaaaaa bbbb", "bbbb aaaaaa bbbb", "cccc bbbbbb cccc", "cccc bbbbbb cccc", "cccc cccccc cccc", "cccc cccccc cccc"];
const TAKEN = ["A3", "A4", "A6", "A7", "B8", "B9", "B10", "C1", "C2", "C6", "D5", "D6", "D12", "E3", "E9", "E10", "F7", "F8", "G1", "G13", "G14"];
const CLASSES = { a: { name: "Front", price: 48, color: "#ff5b2e" }, b: { name: "Middle", price: 34, color: "#ffb224" }, c: { name: "Back", price: 22, color: "#b9a4ff" } };
const CINEMA = Array.from({ length: 8 }, () => "aaaaaa aaaaaa");
const BUS = Array.from({ length: 9 }, () => "aa aa");
const MAX = { maxWidth: 520 };

export function SeatsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#111113" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Seats rows={HALL} taken={TAKEN} classes={CLASSES} defaultCount={3} style={MAX} /> : null}
      {v === "cinema" ? <Seats front="Screen" rows={CINEMA} taken={["C4", "C5", "D6", "D7", "E2", "E3", "F9", "F10", "F11", "H1"]} classes={{ a: { name: "Seat", price: 14, color: "#1d3bff" } }} style={MAX} /> : null}
      {v === "bus" ? <Seats front="Driver" maxCount={2} rows={BUS} taken={["A1", "B3", "B4", "D2", "F1", "F2", "G4"]} classes={{ a: { name: "Seat", price: 19, color: "#17a35b" } }} style={{ maxWidth: 260 }} /> : null}
      {v === "dark" ? <Seats ink="#f4f4f5" paper="#111113" rows={HALL} taken={TAKEN} classes={CLASSES} defaultCount={4} style={MAX} /> : null}
    </main>
  );
}
