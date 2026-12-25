"use client";

import { useEffect, useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { StatusPill, type StatusPillProps } from "@/registry/statuspill/statuspill";

const BASE: StatusPillProps = {
  steps: ["Reading the brief", "Looking for train times to Tartu", "Comparing 14 cabins"],
  seconds: 7,
};
const ALL = [
  "Reading the brief",
  "Looking for train times to Tartu",
  "Comparing 14 cabins",
  "Asking about dogs",
  "Writing it all down",
];
function Running(props: StatusPillProps) {
  const [t, setT] = useState(props.state ? 7 : 0);
  const [state, setState] = useState<"working" | "paused" | "done">(props.state ?? "working");
  useEffect(() => {
    if (state !== "working") return;
    const i = setInterval(() => setT((q) => q + 1), 1000);
    return () => clearInterval(i);
  }, [state]);
  const over = state === "working" && t >= ALL.length * 3;
  return <StatusPill {...props} steps={ALL.slice(0, Math.min(ALL.length, Math.floor(t / 3) + 1))} seconds={Math.min(t, ALL.length * 3)} state={over ? "done" : state} onPause={() => setState("paused")} onResume={() => setState("working")} onStop={() => setState("done")} />;
}
const VARIANTS = ["default", "dark", "paused", "warm"] as const;
const PAGE = { default: "#ffd23f", dark: "#101012", paused: "#ececef", warm: "#1f3bff" };

export function StatusPillDemo() {
  const v = useVariant(VARIANTS);
  const [n, setN] = useState(0);
  if (!v) return null;
  const props: StatusPillProps = v === "dark" ? { ...BASE, ...{ ink: "#111113", paper: "#ffffff", accent: "#1f3bff" } } : v === "paused" ? { ...BASE, state: "paused" } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#ffd23f", accent: "#1d1a14" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <div style={{ height: 320, width: "100%", display: "grid", justifyItems: "center", alignItems: "start" }}><Running key={v + n} {...props} /></div>
        <button type="button" onClick={() => setN(n + 1)} style={{ marginTop: 24, height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: v === "dark" ? "#ffffff24" : "#11111314", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Play again</button>
      </div>
    </main>
  );
}
