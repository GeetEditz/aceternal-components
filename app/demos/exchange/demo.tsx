"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Exchange, type ExchangeMoney, type ExchangeProps } from "@/registry/exchange/exchange";

const MONEY: ExchangeMoney[] = [
  { code: "EUR", name: "Euro", sign: "€", rate: 1, color: "#1f4fd8" }, { code: "GBP", name: "British pound", sign: "£", rate: 0.86, color: "#8a1c5c" }, { code: "USD", name: "US dollar", sign: "$", rate: 1.09, color: "#1d7a46" },
  { code: "INR", name: "Indian rupee", sign: "₹", rate: 98.4, color: "#d65a00" }, { code: "JPY", name: "Japanese yen", sign: "¥", rate: 171.2, color: "#c8102e", digits: 0 }, { code: "CHF", name: "Swiss franc", sign: "Fr", rate: 0.94, color: "#b3261e" },
];

function Kept(p: Partial<ExchangeProps>) { const [v, setV] = useState({ from: "EUR", to: "INR", amount: 1000 }); return <Exchange {...p} money={MONEY} value={v} onChange={setV} note="Arrives today, before 6 pm" onSend={p.fee ? undefined : () => {}} />; }

const VARIANTS = ["default", "dark", "free", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","free":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, free: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function ExchangeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={560}><Kept key={v} fee={v === "free" ? { fixed: 0, share: 0 } : undefined} {...LOOK[v]} /></Stage>;
}
