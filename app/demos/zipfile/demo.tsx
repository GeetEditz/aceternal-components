"use client";

import { useVariant } from "@/lib/use-variant";
import { ZipFile, type ZipFileProps } from "@/registry/zipfile/zipfile";

const BASE: ZipFileProps = {
  width: 420,
};
const VARIANTS = ["default", "dark", "word", "warm"] as const;
const PAGE = { default: "#e7e4dd", dark: "#101012", word: "#cfe0d6", warm: "#ffd9c2" };

export function ZipFileDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: ZipFileProps = v === "dark" ? { ...BASE, ...{ ink: "#ffffff", paper: "#1f3bff" } } : v === "word" ? { ...BASE, name: "Holiday.zip", word: "Sun" } : v === "warm" ? { ...BASE, ...{ ink: "#ffffff", paper: "#e8431a" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <ZipFile key={v} {...props} />
      </div>
    </main>
  );
}
