"use client";

import { useVariant } from "@/lib/use-variant";
import { PriceChart, type ChartRange, type PriceChartProps } from "@/registry/pricechart/pricechart";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* ---------- Price chart: an invented railway company ---------- */
const walk = (n: number, seed: number, from: number, to: number, rough: number) => {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
  const w = [0];
  for (let i = 1; i < n; i++) w.push(w[i - 1]! + r() * rough);
  return w.map((v, i) => from + (to - from) * (i / (n - 1)) + v - (w[n - 1]! * i) / (n - 1));
};
const two = (n: number) => String(n).padStart(2, "0");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = (ago: number) => {
  const d = new Date(Date.UTC(2027, 4, 14) - ago * 864e5);
  return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
const NOW = 184.36;
const mk = (n: number, seed: number, from: number, rough: number, label: (i: number) => string) => walk(n, seed, from, NOW, rough).map((value, i) => ({ value, label: label(i) }));
const RANGES: ChartRange[] = [
  { id: "d", label: "1D", name: "today", points: mk(103, 77, 181.9, 0.9, (i) => `${two(9 + Math.floor((i * 5) / 60))}:${two((i * 5) % 60)}`) },
  { id: "w", label: "1W", name: "past week", points: mk(120, 4242, 189.2, 2.1, (i) => `${["Mon", "Tue", "Wed", "Thu", "Fri"][Math.floor(i / 24)]} ${two(9 + Math.floor(((i % 24) * 21) / 60))}:${two(((i % 24) * 21) % 60)}`) },
  { id: "m", label: "1M", name: "past month", points: mk(90, 991, 171.4, 4.2, (i) => day(Math.round(((89 - i) * 30) / 89))) },
  { id: "y", label: "1Y", name: "past year", points: mk(183, 31337, 128.5, 7.5, (i) => day((182 - i) * 2)) },
  { id: "a", label: "5Y", name: "past five years", points: mk(200, 2024, 64.2, 11, (i) => day(Math.round(((199 - i) * 1825) / 199))) },
];
const VISITS: ChartRange[] = [
  { id: "m", label: "30D", name: "past 30 days", points: walk(30, 515, 5210, 4380, 900).map((v, i) => ({ value: Math.round(v), label: day(29 - i) })) },
  { id: "q", label: "90D", name: "past 90 days", points: walk(90, 8080, 2900, 4380, 700).map((v, i) => ({ value: Math.round(v), label: day(89 - i) })) },
];
const euro = (v: number) => `€${v.toFixed(2)}`;
const whole = (v: number) => Math.round(v).toLocaleString("en-US");

const VARIANTS = ["default", "dark", "visitors", "small"] as const;
export function PriceChartDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const dark = v === "dark";
  const look: Partial<PriceChartProps> = dark ? { ink: "#f4f4f5", paper: "#0c0c0e", up: "#35d07f", down: "#ff6a55" } : v === "visitors" ? { title: "Visitors a day", label: "Visitors a day", up: "#1f3bff", down: "#d9480f", ranges: VISITS, format: whole, defaultRange: "q" } : v === "small" ? { height: 120, ranges: RANGES.slice(0, 3) } : {};
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", justifyItems: "center", padding: "24px 20px", background: dark ? "#0c0c0e" : "#ffffff", fontFamily: SANS }}>
      <div style={{ width: `min(${v === "small" ? 420 : 900}px, 100%)` }}>
        <PriceChart key={v} title="Halden Rail" label="Price of Halden Rail" ranges={RANGES} defaultRange="m" format={euro} {...look} />
      </div>
    </main>
  );
}
