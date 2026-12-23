"use client";

import { useVariant } from "@/lib/use-variant";
import { DateRange } from "@/registry/daterange/daterange";

const VARIANTS = ["default", "empty", "dark", "french"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const RANGE: [string, string] = ["2027-03-10", "2027-03-19"];
const PRESETS: { label: string; value: [string, string] }[] = [
  { label: "Long weekend", value: ["2027-03-05", "2027-03-08"] },
  { label: "Two weeks", value: ["2027-03-08", "2027-03-22"] },
  { label: "Easter", value: ["2027-03-26", "2027-04-02"] },
];

export function DateRangeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <DateRange defaultValue={RANGE} presets={PRESETS} /> : null}
      {v === "empty" ? <DateRange month="2027-05" weekStart={0} /> : null}
      {v === "dark" ? <DateRange ink="#c9f24b" paper="#111113" defaultValue={RANGE} /> : null}
      {v === "french" ? <DateRange locale="fr-FR" unit={["nuit", "nuits"]} defaultValue={RANGE} /> : null}
    </main>
  );
}
