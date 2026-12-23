"use client";

import { useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { Undo, type UndoState } from "@/registry/undo/undo";

const VARIANTS = ["default", "single", "archive", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

function Files() {
  const [state, setState] = useState<Record<string, UndoState>>({});
  return (
    <div style={{ width: "min(440px, 100%)" }}>
      {["Brand guidelines.pdf", "Contract, spring.docx", "Launch photos.zip"].map((f) => {
        const off = (state[f] ?? "idle") !== "idle";
        return (
          <div key={f} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 72, borderBottom: "1px solid #e4e4e7" }}>
            <span style={{ color: off ? "#6b6b74" : "#111113", backgroundImage: "linear-gradient(currentColor, currentColor)", backgroundRepeat: "no-repeat", backgroundPosition: "0 55%", backgroundSize: `${off ? 100 : 0}% 1.5px`, transition: "background-size .4s cubic-bezier(.2,.8,.2,1), color .3s" }}>{f}</span>
            <Undo subject={f} paper="#f4f4f5" onStateChange={(s) => setState((o) => ({ ...o, [f]: s }))} />
          </div>
        );
      })}
    </div>
  );
}

export function UndoDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#18181b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Files /> : null}
      {v === "single" ? <Undo seconds={8} paper="#f4f4f5" /> : null}
      {v === "archive" ? <Undo label="Archive" doneLabel="Archived" danger="#1d3bff" paper="#f4f4f5" /> : null}
      {v === "dark" ? <Undo ink="#f4f4f5" paper="#18181b" danger="#ff7a6b" /> : null}
    </main>
  );
}
