"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Insert, type InsertItem, type InsertProps } from "@/registry/insert/insert";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const START: InsertItem[] = ["Book the ferry for the 14th", "Ask Noor for the tent", "Buy gas and matches", "Check the tyres", "Water the tomatoes before we go"].map((text, i) => ({ id: `t${i}`, text, done: i === 0 }));
const SHOP: InsertItem[] = ["Lemons", "Rye bread", "Olives, the big ones", "Washing-up liquid"].map((text, i) => ({ id: `s${i}`, text, done: i === 1 }));
function Card({ first, title, ...look }: { first: InsertItem[]; title: string } & Partial<InsertProps>) {
  const [items, setItems] = useState(first);
  return (
    <div style={{ width: "min(560px, 100%)", boxSizing: "border-box", margin: "0 auto", padding: "clamp(22px, 5vw, 40px)", borderRadius: 28, background: look.paper ?? "#fff", color: look.ink ?? "#0c0c0e", boxShadow: "0 24px 60px -24px #0004" }}>
      <h1 style={{ margin: "0 0 14px 8px", fontSize: 30, fontWeight: 650, letterSpacing: "-.035em" }}>{title}</h1>
      <Insert {...look} label={title} items={items} onChange={setItems} />
    </div>
  );
}

const VARIANTS = ["default", "dark", "empty", "yellow"] as const;
export function InsertDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", padding: "32px 14px", background: v === "dark" ? "#0c0c0e" : v === "yellow" ? "#17171a" : "#ececef", fontFamily: SANS }}>
      {v === "default" ? <Card first={START} title="Before Bornholm" placeholder="Something to do" /> : null}
      {v === "dark" ? <Card first={START} title="Before Bornholm" placeholder="Something to do" ink="#f4f4f5" paper="#1c1c1f" accent="#ff6a3d" /> : null}
      {v === "empty" ? <Card first={[]} title="Today" placeholder="The first thing" /> : null}
      {v === "yellow" ? <Card first={SHOP} title="Groceries" placeholder="Something to eat" ink="#17171a" paper="#ffd23f" accent="#17171a" /> : null}
    </main>
  );
}
