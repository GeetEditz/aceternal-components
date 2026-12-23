"use client";

import { useVariant } from "@/lib/use-variant";
import { Picker } from "@/registry/picker/picker";

const VARIANTS = ["default", "colour", "max", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const TEAMS = ["Design", "Engineering", "Marketing", "Finance", "Support", "Research", "Sales", "Legal", "Operations"].map((label) => ({ id: label.toLowerCase(), label }));
const LABELS = [["Urgent", "#e5432d"], ["Idea", "#ffb224"], ["Bug", "#ff7a4f"], ["Approved", "#12a35e"], ["Waiting", "#8b8b94"], ["Research", "#4f6bff"], ["Launch", "#a06bff"]].map(([label, c]) => ({ id: label!, label: label!, mark: <span style={{ width: 9, height: 9, borderRadius: 5, background: c }} /> }));
const BOX = { width: "min(440px, 100%)", minHeight: 280 };

export function PickerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Picker label="Teams with access" placeholder="Add a team" options={TEAMS} defaultValue={["design"]} style={BOX} /> : null}
      {v === "colour" ? <Picker label="Labels" placeholder="Add a label" options={LABELS} defaultValue={["Launch", "Idea"]} style={BOX} /> : null}
      {v === "max" ? <Picker label="Pick up to three" max={3} options={TEAMS} style={BOX} /> : null}
      {v === "dark" ? <Picker ink="#f4f4f5" paper="#18181b" label="Teams with access" options={TEAMS} defaultValue={["sales"]} style={BOX} /> : null}
    </main>
  );
}
