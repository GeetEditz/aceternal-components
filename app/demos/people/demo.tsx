"use client";

import { useVariant } from "@/lib/use-variant";
import { People } from "@/registry/people/people";

const VARIANTS = ["default", "action", "few", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const TEAM = [
  { id: "a", name: "Amara Osei", note: "Design, Accra", color: "#1d3bff", ink: "#fff", online: true },
  { id: "j", name: "Jonas Lindqvist", note: "Engineering, Malmö", color: "#c9f24b", ink: "#111113", online: true },
  { id: "p", name: "Priya Raman", note: "Product, Chennai", color: "#ff5b2e", ink: "#111113" },
  { id: "m", name: "Mateo Rivas", note: "Support, Bogotá", color: "#6d3bd1", ink: "#fff", online: true },
  { id: "h", name: "Hana Kovář", note: "Research, Brno", color: "#d9d4ff", ink: "#111113" },
  { id: "n", name: "Noor Haddad", note: "Finance, Amman", color: "#0f6b4a", ink: "#fff" },
  { id: "t", name: "Theo Marsh", note: "Sales, Leeds", color: "#ffb224", ink: "#111113", online: true },
];
const TOP = { margin: "4vh auto 0" };

export function PeopleDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <People align="center" people={TEAM} style={TOP} /> : null}
      {v === "action" ? <People align="center" people={TEAM} action={(p) => <button type="button" aria-label={`Write to ${p.name}`} style={{ height: 44, padding: "0 14px", border: 0, borderRadius: 12, background: "#ececef", font: "inherit", fontSize: 15, cursor: "pointer" }}>Write</button>} style={TOP} /> : null}
      {v === "few" ? <People align="center" people={TEAM.slice(0, 3)} style={TOP} /> : null}
      {v === "dark" ? <People align="center" ink="#f4f4f5" paper="#18181b" people={TEAM} style={TOP} /> : null}
    </main>
  );
}
