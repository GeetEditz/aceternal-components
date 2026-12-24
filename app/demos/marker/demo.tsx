"use client";

import { useVariant } from "@/lib/use-variant";
import { Marker } from "@/registry/marker/marker";

const VARIANTS = ["default", "colours", "bare", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const ARTICLE = (
    <div style={{ fontSize: 18, lineHeight: 1.65 }}>
      <h3 style={{ margin: "0 0 12px", fontSize: 28, lineHeight: 1.15, letterSpacing: "-0.03em" }}>The chair by the window</h3>
      <p style={{ margin: "0 0 16px" }}>Every house has one place where people end up without deciding to. It is rarely the best chair. It is the one with light from the left, a table within reach and a view of the door.</p>
      <p style={{ margin: 0 }}>When we design a room we start by looking for that place. We bring a lamp, sit down at different hours, and <strong>wait until somebody asks if we are comfortable</strong>. Only then do we begin to draw.</p>
    </div>
);
const ONE = [{ id: "one", start: 90, end: 118, color: "#ffe14d", note: "Good opening for the talk" }];
const TWO = [{ name: "Agree", value: "#b8f0a0" }, { name: "Doubt", value: "#ffc9b8" }];
const DEEP = [{ name: "Blue", value: "#2a3fae" }, { name: "Green", value: "#0f6b4a" }, { name: "Rust", value: "#9a3617" }];
const WIDE = { width: "min(620px, 100%)" };

export function MarkerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Marker paper="#f4f4f5" defaultMarks={ONE} style={WIDE}>{ARTICLE}</Marker> : null}
      {v === "colours" ? <Marker paper="#f4f4f5" colors={TWO} defaultMarks={[{ ...ONE[0]!, color: "#b8f0a0", note: undefined }]} style={WIDE}>{ARTICLE}</Marker> : null}
      {v === "bare" ? <Marker paper="#f4f4f5" list={false} defaultMarks={ONE} style={WIDE}>{ARTICLE}</Marker> : null}
      {v === "dark" ? <Marker ink="#f4f4f5" paper="#09090b" colors={DEEP} defaultMarks={[{ ...ONE[0]!, color: "#2a3fae" }]} style={WIDE}>{ARTICLE}</Marker> : null}
    </main>
  );
}
