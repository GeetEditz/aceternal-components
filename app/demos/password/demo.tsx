"use client";

import { useVariant } from "@/lib/use-variant";
import { Password } from "@/registry/password/password";

const VARIANTS = ["default", "own", "plain", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const OWN = [
  { text: "16 characters", test: (v: string) => v.length >= 16 },
  { text: "A space or a sign", test: (v: string) => /[^\p{L}\d]/u.test(v) },
  { text: "Not only one letter", test: (v: string) => new Set(v).size > 4 },
];
const WIDE = { width: "min(460px, 100%)" };

export function PasswordDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Password style={WIDE} /> : null}
      {v === "own" ? <Password rules={OWN} doneText="Nobody will guess that" style={WIDE} /> : null}
      {v === "plain" ? <Password makeText={false} accent="#0f6b4a" style={WIDE} /> : null}
      {v === "dark" ? <Password ink="#f4f4f5" paper="#09090b" accent="#8ea0ff" right="#5fe08f" style={WIDE} /> : null}
    </main>
  );
}
