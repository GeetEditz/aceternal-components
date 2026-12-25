"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { ModelPicker, type ModelPickerProps } from "@/registry/modelpicker/modelpicker";

const BASE: ModelPickerProps = {
  models: [
    { id: "s", name: "Small", note: "For short, simple things", values: [1, 0.5, 0.2], color: "#0b7a50" },
    { id: "m", name: "Medium", note: "For most of the day", values: [0.7, 0.8, 0.5], color: "#1f3bff" },
    { id: "l", name: "Large", note: "For hard questions", values: [0.4, 1, 0.9], color: "#e8421a" },
  ],
  defaultValue: "m",
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "traits", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", traits: "#ffffff", warm: "#f4ecdc" };

export function ModelPickerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: ModelPickerProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "traits" ? { ...BASE, traits: ["Fast", "Careful", "Costly"] } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(640px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <ModelPicker key={v} {...props} />
      </div>
    </main>
  );
}
