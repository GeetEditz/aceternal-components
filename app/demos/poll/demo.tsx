"use client";

import { useVariant } from "@/lib/use-variant";
import { Poll } from "@/registry/poll/poll";
import { DemoMain } from "@/lib/demo-tile";

const VARIANTS = ["default", "voted", "lime", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const PLACES = [{ id: "lisbon", label: "Lisbon", votes: 41 }, { id: "copenhagen", label: "Copenhagen", votes: 27 }, { id: "naples", label: "Naples", votes: 38 }, { id: "home", label: "Stay at home", votes: 9 }];
const ASK = "Where should we go for the summer meeting?";
const WIDE = { width: "min(480px, 100%)" };

export function PollDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <DemoMain style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Poll question={ASK} options={PLACES} note="Open until Friday" style={WIDE} /> : null}
      {v === "voted" ? <Poll defaultChoice="naples" question={ASK} options={PLACES} style={WIDE} /> : null}
      {v === "lime" ? <Poll color="#c9f24b" colorInk="#111113" question="Shall we move the meeting to Thursday?" options={[{ id: "yes", label: "Yes, please", votes: 12 }, { id: "no", label: "Keep it on Monday", votes: 7 }]} style={WIDE} /> : null}
      {v === "dark" ? <Poll ink="#f4f4f5" paper="#18181b" question={ASK} options={PLACES} style={WIDE} /> : null}
    </DemoMain>
  );
}
