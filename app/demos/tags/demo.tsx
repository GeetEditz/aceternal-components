"use client";

import { useVariant } from "@/lib/use-variant";
import { Tags } from "@/registry/tags/tags";

const VARIANTS = ["default", "people", "limit", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const SKILLS = ["Illustration", "Motion", "Prototyping", "Research", "Photography", "Writing", "Layout", "Branding"];
const WIDE = { width: "min(560px, 100%)", minHeight: 260 };

export function TagsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Tags label="Skills" defaultValue={["Typography"]} suggestions={SKILLS} style={WIDE} /> : null}
      {v === "people" ? <Tags label="Invite people" placeholder="Paste or type addresses" defaultValue={["hana@example.com", "theo.example.com"]} check={(t) => /^\S+@\S+\.\S+$/.test(t)} checkText="That is not an email address" style={WIDE} /> : null}
      {v === "limit" ? <Tags label="Topics" max={3} defaultValue={["Research"]} suggestions={SKILLS} accent="#ff5b2e" accentInk="#111113" style={WIDE} /> : null}
      {v === "dark" ? <Tags ink="#f4f4f5" paper="#09090b" accent="#c9f24b" accentInk="#111113" label="Skills" defaultValue={["Typography"]} suggestions={SKILLS} style={WIDE} /> : null}
    </main>
  );
}
