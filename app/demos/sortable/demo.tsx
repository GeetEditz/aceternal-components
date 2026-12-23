"use client";

import { useVariant } from "@/lib/use-variant";
import { Sortable } from "@/registry/sortable/sortable";

const VARIANTS = ["default", "content", "tight", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const TASKS = ["Rewrite the welcome email", "Ship the new pricing page", "Talk to five customers", "Clean up old reports", "Plan the summer release"].map((label) => ({ id: label, label }));
const SONGS = [["Harbour lights", "3:42", "#1d3bff"], ["Second wind", "4:05", "#ff5b2e"], ["Paper moon", "2:58", "#c9f24b"], ["Slow train", "5:16", "#b9a4ff"]].map(([label, time, c]) => ({
  id: label!,
  label: label!,
  content: <span style={{ display: "flex", flex: 1, alignItems: "center", gap: 14 }}><span style={{ width: 44, height: 44, borderRadius: 10, background: c }} /><span style={{ flex: 1, fontWeight: 500 }}>{label}</span><span style={{ color: "#6b6b74" }}>{time}</span></span>,
}));
const MAX = { maxWidth: 460 };

export function SortableDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Sortable label="Priorities" items={TASKS} style={MAX} /> : null}
      {v === "content" ? <Sortable label="Queue" row={76} items={SONGS} style={MAX} /> : null}
      {v === "tight" ? <Sortable label="Priorities" row={48} gap={2} numbers={false} items={TASKS} style={MAX} /> : null}
      {v === "dark" ? <Sortable label="Priorities" ink="#f4f4f5" paper="#18181b" items={TASKS} style={MAX} /> : null}
    </main>
  );
}
