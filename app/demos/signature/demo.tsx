"use client";

import { useVariant } from "@/lib/use-variant";
import { Signature } from "@/registry/signature/signature";

const VARIANTS = ["default", "blue", "drawn", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const WIDE = { width: "min(560px, 100%)" };

export function SignatureDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Signature style={WIDE} /> : null}
      {v === "blue" ? <Signature ink="#1d3bff" weight={6} style={WIDE} /> : null}
      {v === "drawn" ? <Signature typed={false} height={170} hint="Initials" style={WIDE} /> : null}
      {v === "dark" ? <Signature ink="#f4f4f5" paper="#18181b" style={WIDE} /> : null}
    </main>
  );
}
