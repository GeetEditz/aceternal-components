"use client";

import { useVariant } from "@/lib/use-variant";
import { Passcode } from "@/registry/passcode/passcode";

const VARIANTS = ["default", "four", "resend", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const check = (code: string) => new Promise<boolean>((done) => setTimeout(() => done(code.startsWith("4829")), 900));
const WIDE = { width: "min(440px, 100%)", textAlign: "center" as const };
const Hint = ({ children }: { children: string }) => <p style={{ margin: "0 0 22px", fontSize: 16, color: "#5f5f68" }}>{children}</p>;

export function PasscodeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <div style={WIDE}><Hint>Try 482 913, or anything else</Hint><Passcode paper="#f4f4f5" onComplete={check} /></div> : null}
      {v === "four" ? <div style={WIDE}><Hint>Try 4829, or anything else</Hint><Passcode paper="#f4f4f5" length={4} onComplete={check} /></div> : null}
      {v === "resend" ? <div style={WIDE}><Hint>Try 482 913, or anything else</Hint><Passcode paper="#f4f4f5" onComplete={check} onResend={() => {}} wait={20} /></div> : null}
      {v === "dark" ? <div style={WIDE}><Passcode ink="#f4f4f5" paper="#09090b" accent="#8ea0ff" onComplete={check} /></div> : null}
    </main>
  );
}
