"use client";

import { useState } from "react";
import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { WorkQueue, type WorkQueueProps } from "@/registry/workqueue/workqueue";

const BASE: WorkQueueProps = {
  jobs: [
    { id: "0-0", label: "Sort the photos", takes: 1.6, fails: false },
    { id: "0-1", label: "Answer Mila", takes: 2.7, fails: false },
    { id: "0-2", label: "Sum up the call", takes: 3.8, fails: false },
    { id: "0-3", label: "Book a room", takes: 2.15, fails: false },
    { id: "0-4", label: "Check invoice 88", takes: 3.25, fails: true },
    { id: "0-5", label: "Translate menu", takes: 1.6, fails: false },
    { id: "0-6", label: "Draft the poster", takes: 2.7, fails: false },
    { id: "0-7", label: "Rename files", takes: 3.8, fails: false },
    { id: "0-8", label: "Call the printer", takes: 2.15, fails: false },
    { id: "0-9", label: "Update the list", takes: 3.25, fails: false },
    { id: "0-10", label: "Read the contract", takes: 1.6, fails: false },
    { id: "0-11", label: "Make a backup", takes: 2.7, fails: false },
  ],
  workers: [{ id: "a", name: "Ada", color: "#1f3bff" }, { id: "b", name: "Bo", color: "#6b4fd8" }, { id: "c", name: "Cleo", color: "#0b7a50" }],
};
const NIGHT = onDark(BASE);
const more = (round: number) => BASE.jobs.slice(0, 6).map((j) => ({ ...j, id: `${round}-${j.id}` }));
const VARIANTS = ["default", "dark", "alone", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", alone: "#ffffff", warm: "#f4ecdc" };

export function WorkQueueDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: WorkQueueProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "alone" ? { ...BASE, workers: [{ id: "a", name: "Ada", color: "#e8431a" }] } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <WorkQueue key={v + n} more={more} {...props} />
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
