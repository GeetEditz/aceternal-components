"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { SplitBill, type BillItem, type BillPerson, type SplitBillProps } from "@/registry/splitbill/splitbill";

const face = (skin: string, hair: string, top: string, long?: boolean) => <svg viewBox="0 0 60 60" aria-hidden><rect width="60" height="60" fill={top} /><path d="M8 62c2-18 42-18 44 0z" fill="#fff" />{long ? <path d="M13 46V26a17 17 0 0 1 34 0v20z" fill={hair} /> : null}<rect x="25" y="36" width="10" height="12" fill={skin} /><circle cx="30" cy="28" r="12.500" fill={skin} /><path d="M16.500 27c0-22 27-22 27 0-5-1-8-4-10-8-3 5-9 8-17 8z" fill={hair} /><circle cx="25.500" cy="29" r="1.500" fill="#1a1410" /><circle cx="34.500" cy="29" r="1.500" fill="#1a1410" /><path d="M26 34.500q4 3 8 0" stroke="#1a1410" strokeWidth="1.600" fill="none" strokeLinecap="round" /></svg>;
const FACES = { ana: face("#f0bd95", "#4b2a17", "#ffb3c7", true), ben: face("#8a5a3c", "#17120f", "#8fc1ff"), cleo: face("#d99a6c", "#c2420c", "#a6e3bd", true), dan: face("#f6d0ad", "#e0a83a", "#cdb9ff"), eli: face("#6f4630", "#17120f", "#ffd98a", true), finn: face("#f0bd95", "#7a4a26", "#9fe0ea") };
const BILL: BillItem[] = [{ id: "1", name: "Mushroom risotto", price: 14.5 }, { id: "2", name: "Pizza with capers", price: 12.9 }, { id: "3", name: "Fried squid", price: 9.8 }, { id: "4", name: "Bottle of white wine", price: 24 }, { id: "5", name: "Lemonade", price: 4.2 }, { id: "6", name: "Tiramisu", price: 6.5 }];
const TABLE: BillPerson[] = [{ id: "ana", name: "Ana", color: "#d31c5b", face: FACES.ana }, { id: "ben", name: "Ben", color: "#1f3bff", face: FACES.ben }, { id: "cleo", name: "Cleo", color: "#0b7a50", face: FACES.cleo }, { id: "dan", name: "Dan", color: "#7a2bd0", face: FACES.dan }];
function Kept(p: Partial<SplitBillProps>) {
  const [had, setHad] = useState<Record<string, string[]>>({ 1: ["ana"], 2: ["ben"], 4: ["ana", "ben", "dan"] });
  const [tip, setTip] = useState(10);
  return <SplitBill {...p} items={BILL} people={TABLE} value={had} onChange={setHad} tip={tip} onTip={setTip} />;
}

const dollars = (n: number) => `$${n.toFixed(2)}`;

const VARIANTS = ["default", "dark", "dollars", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","dollars":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, dollars: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function SplitBillDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={540}><Kept key={v} {...(v === "dollars" ? { format: dollars, tips: [10, 15, 18, 20] } : {})} {...LOOK[v]} /></Stage>;
}
