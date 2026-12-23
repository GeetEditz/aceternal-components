"use client";

import { useVariant } from "@/lib/use-variant";
import { AddToCart } from "@/registry/addtocart/addtocart";

const VARIANTS = ["default", "colour", "light", "limit"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const card = (button: React.ReactNode) => (
  <div style={{ width: "min(340px, 100%)", padding: 20, boxSizing: "border-box", borderRadius: 24, background: "#fff", border: "1px solid #e4e4e7" }}>
    <div style={{ height: 230, borderRadius: 14, background: "#ececef", display: "grid", placeItems: "center" }}>
      <svg width="130" height="160" viewBox="0 0 120 150" aria-hidden><path d="M36 10h48l22 62H14z" fill="#111113" /><path d="M57 72h6v62h-6z" fill="#8b8b94" /><path d="M32 134h56v7H32z" fill="#111113" /></svg>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", margin: "16px 0 18px" }}><strong style={{ fontWeight: 600 }}>Table lamp</strong><span>$84</span></div>
    <div style={{ display: "flex", justifyContent: "flex-end" }}>{button}</div>
  </div>
);

export function AddToCartDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? card(<AddToCart product="Table lamp" max={24} />) : null}
      {v === "colour" ? card(<AddToCart product="Table lamp" ink="#1d3bff" defaultValue={2} />) : null}
      {v === "light" ? card(<AddToCart product="Table lamp" label="Add" ink="#ececef" paper="#111113" />) : null}
      {v === "limit" ? card(<AddToCart product="Table lamp" label="Add to bag" max={4} />) : null}
    </main>
  );
}
