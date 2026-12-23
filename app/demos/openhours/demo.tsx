"use client";

import { useVariant } from "@/lib/use-variant";
import { OpenHours, type Hours } from "@/registry/openhours/openhours";

const VARIANTS = ["default", "bar", "availability", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const SHOP: Hours[] = [[[9, 17]], [[9, 12.5], [14, 19]], [[9, 17]], [[9, 17]], [[10, 22]], [[10, 16]], []];
const BAR: Hours[] = [[], [], [[17, 24]], [[17, 25]], [[16, 27]], [[15, 27]], [[15, 23]]];
const FREE: Hours[] = [[[9, 11]], [[13, 17]], [], [[9, 12], [15, 18]], [[8, 12]]];
const MAX = { width: "100%", maxWidth: 1000 };

export function OpenHoursDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#111113" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <OpenHours defaultValue={SHOP} style={MAX} /> : null}
      {v === "bar" ? <OpenHours range={[14, 28]} color="#ff5b2e" colorInk="#111113" defaultValue={BAR} style={MAX} /> : null}
      {v === "availability" ? <OpenHours hour12 closedLabel="Not free" color="#0f6b4a" days={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]} defaultValue={FREE} style={MAX} /> : null}
      {v === "dark" ? <OpenHours ink="#f4f4f5" paper="#111113" color="#c9f24b" colorInk="#111113" style={MAX} /> : null}
    </main>
  );
}
