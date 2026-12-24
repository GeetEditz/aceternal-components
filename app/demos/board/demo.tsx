"use client";

import { useVariant } from "@/lib/use-variant";
import { Board, type BoardColumn } from "@/registry/board/board";

const VARIANTS = ["default", "text", "tinted", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const face = (tag: string, color: string, ink: string, label: string, who: string) => (
  <>
    <span style={{ display: "inline-block", padding: "3px 9px", borderRadius: 8, background: color, color: ink, fontSize: 13, fontWeight: 600 }}>{tag}</span>
    <span style={{ display: "block", margin: "9px 0 0", fontSize: 16, fontWeight: 500 }}>{label}</span>
    <span style={{ display: "block", marginTop: 6, fontSize: 14, color: "#5f5f68" }}>{who}</span>
  </>
);
const card = (tag: string, color: string, ink: string, label: string, who: string) => ({ id: label, label, content: face(tag, color, ink, label, who) });
const COLS: BoardColumn[] = [
  { id: "todo", title: "To do", color: "#8b8b94", cards: [card("Design", "#d9d4ff", "#111113", "New icons for the menu", "Hana, Friday"), card("Website", "#1d3bff", "#fff", "Rewrite the pricing page", "Priya, Monday"), card("Support", "#c9f24b", "#111113", "Answer the Lisbon letters", "Mateo, today")] },
  { id: "doing", title: "Doing", color: "#1d3bff", cards: [card("Website", "#1d3bff", "#fff", "Faster search", "Jonas, today"), card("Print", "#ff5b2e", "#111113", "Spring catalogue", "Amara, Thursday")] },
  { id: "check", title: "In review", color: "#ffb224", cards: [card("Design", "#d9d4ff", "#111113", "Photos for the lamp", "Theo, tomorrow")] },
  { id: "done", title: "Done", color: "#17a35b", cards: [] },
];
const line = (label: string) => ({ id: label, label });
const READING: BoardColumn[] = [
  { id: "next", title: "Next", cards: ["The tall house", "Notes on salt", "A year of rain"].map(line) },
  { id: "now", title: "Reading", cards: ["Small rooms"].map(line) },
  { id: "read", title: "Finished", cards: [] },
];
const plain = (cols: BoardColumn[]) => cols.map((c) => ({ ...c, cards: c.cards.map((k) => ({ id: k.id, label: k.label })) }));
const WIDE = { width: "min(1160px, 100%)", minWidth: 0 };

export function BoardDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#fafafa", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Board columns={COLS} style={WIDE} /> : null}
      {v === "text" ? <Board columns={READING} empty="Drop a book here" style={WIDE} /> : null}
      {v === "tinted" ? <Board tray="#dfe5ff" columns={COLS} style={WIDE} /> : null}
      {v === "dark" ? <Board ink="#f4f4f5" paper="#2a2a30" tray="#18181b" columns={plain(COLS)} style={WIDE} /> : null}
    </main>
  );
}
