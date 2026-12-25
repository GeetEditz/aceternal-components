"use client";

import { useVariant } from "@/lib/use-variant";
import { Crew, type CrewProps } from "@/registry/crew/crew";

const BASE: CrewProps = {
  title: "Summer school",
  lead: { name: "Lena", color: "#1f3bff" },
  members: [
    { id: "1", name: "Rui", color: "#e8431a", task: "reads other schools", state: "done" },
    { id: "2", name: "Wim", color: "#0b7a50", task: "writes the courses", state: "working" },
    { id: "3", name: "Cleo", color: "#6b4fd8", task: "builds the page", state: "working" },
    { id: "4", name: "Tom", color: "#a86800", task: "tests old phones", state: "waiting" },
  ],
  message: { from: "Lena", to: "Wim", text: "Make the pottery course sound less serious." },
};
const VARIANTS = ["default", "dark", "open", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", open: "#ffffff", warm: "#e4e8ff" };

export function CrewDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: CrewProps = v === "dark" ? { ...BASE, ...{ ink: "#ffffff", paper: "#111113" } } : v === "open" ? { ...BASE, defaultOpen: true } : v === "warm" ? { ...BASE, ...{ ink: "#1f3bff", paper: "#ffffff" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <div style={{ height: 460, width: "100%" }}><Crew key={v} {...props} /></div>
      </div>
    </main>
  );
}
