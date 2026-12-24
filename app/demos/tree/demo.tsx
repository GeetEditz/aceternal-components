"use client";

import { useVariant } from "@/lib/use-variant";
import { Tree, type TreeNode } from "@/registry/tree/tree";

const VARIANTS = ["default", "deep", "orange", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const FILES: TreeNode[] = [
  { id: "brand", name: "Brand", children: [{ id: "logo", name: "Logo.svg" }, { id: "type", name: "Type.pdf" }, { id: "photos", name: "Photos", children: [{ id: "p1", name: "Harbour.jpg" }, { id: "p2", name: "Studio.jpg" }] }] },
  { id: "bills", name: "Invoices", children: [{ id: "i1", name: "January.pdf" }, { id: "i2", name: "February.pdf" }, { id: "i3", name: "March.pdf" }] },
  { id: "old", name: "Archive", children: [] },
  { id: "notes", name: "Notes.txt" },
  { id: "plan", name: "Plan for spring.doc" },
];
const PROJECT: TreeNode[] = [
  { id: "src", name: "src", children: [{ id: "components", name: "components", children: [{ id: "b", name: "button.tsx" }, { id: "c", name: "card.tsx" }, { id: "icons", name: "icons", children: [{ id: "x", name: "close.svg" }] }] }, { id: "lib", name: "lib", children: [{ id: "u", name: "utils.ts" }] }, { id: "m", name: "main.tsx" }] },
  { id: "public", name: "public", children: [{ id: "f", name: "favicon.ico" }] },
  { id: "pk", name: "package.json" },
  { id: "rd", name: "readme.md" },
];
const WIDE = { width: "min(440px, 100%)", margin: "4vh auto 0" };

export function TreeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Tree label="All files" defaultOpen={["brand"]} nodes={FILES} style={WIDE} /> : null}
      {v === "deep" ? <Tree label="Project" defaultOpen={["src", "components"]} nodes={PROJECT} style={WIDE} /> : null}
      {v === "orange" ? <Tree accent="#ff5b2e" label="All files" defaultOpen={["bills"]} nodes={FILES} style={WIDE} /> : null}
      {v === "dark" ? <Tree ink="#f4f4f5" paper="#09090b" accent="#8ea0ff" label="All files" defaultOpen={["brand"]} nodes={FILES} style={WIDE} /> : null}
    </main>
  );
}
