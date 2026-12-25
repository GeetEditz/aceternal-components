"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { TrendCard, type TrendCardProps } from "@/registry/trendcard/trendcard";

const BASE: TrendCardProps = {
  title: "Sales",
  days: ["2 Mar", "3 Mar", "4 Mar", "5 Mar", "6 Mar", "7 Mar", "8 Mar", "9 Mar", "10 Mar", "11 Mar", "12 Mar", "13 Mar"],
  format: (v) => `$${v.toLocaleString("en")}`,
  lines: [
    { id: "a", label: "Shop", color: "#1f3bff", values: [4100, 4892, 4758, 4129, 4160, 5041, 5715, 5429, 4837, 5040, 5976, 6507] },
    { id: "b", label: "Market", color: "#e8431a", values: [3780, 3307, 2955, 3373, 4079, 4172, 3646, 3405, 3933, 4588, 4543, 3995] },
    { id: "c", label: "Post", color: "#0b7a50", values: [1494, 1534, 1905, 2152, 2001, 1761, 1871, 2258, 2443, 2242, 2038, 2218] },
    { id: "d", label: "Phone", color: "#a86800", values: [1021, 987, 796, 699, 808, 935, 864, 670, 608, 739, 843, 737] },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "two", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", two: "#ffffff", warm: "#f4ecdc" };

export function TrendCardDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: TrendCardProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "two" ? { ...BASE, lines: BASE.lines.slice(0, 2) } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <TrendCard key={v} {...props} />
      </div>
    </main>
  );
}
