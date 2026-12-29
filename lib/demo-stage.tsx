"use client";

import type { CSSProperties, ReactNode } from "react";

import { DemoMain } from "@/lib/demo-tile";

/** The page around a demo. */
export function Stage({ bg, dark, width, children }: { bg: string; dark?: boolean; width: number; children: ReactNode }) {
  return (
    <DemoMain style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: bg, color: dark ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif", "--soft": dark ? "#ffffff24" : "#11111314" } as CSSProperties}>
      <div style={{ width: "100%", maxWidth: width }}>{children}</div>
    </DemoMain>
  );
}

export function StageButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <div style={{ textAlign: "center", marginTop: 22 }}>
      <button type="button" onClick={onClick} style={{ height: 44, padding: "0 18px", border: 0, borderRadius: 22, background: "var(--soft)", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>{children}</button>
    </div>
  );
}
