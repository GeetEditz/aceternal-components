"use client";

import { useState, type ReactNode } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { TabGrid, type GridTab, type TabGridProps } from "@/registry/tabgrid/tabgrid";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const Web = ({ bg, ink = "#111113", h, t, children }: { bg: string; ink?: string; h: string; t: string; children?: ReactNode }) => <div style={{ minHeight: "100%", background: bg, color: ink, padding: "clamp(26px, 6%, 60px)", boxSizing: "border-box" }}><h3 style={{ margin: 0, fontSize: "clamp(38px, 7vw, 76px)", lineHeight: 0.95, letterSpacing: "-.055em", fontWeight: 700, maxWidth: "9em" }}>{h}</h3><p style={{ fontSize: 19, maxWidth: "26em", margin: "18px 0 26px" }}>{t}</p>{children}</div>;
const TABS: GridTab[] = [
  { id: "bread", title: "Slow bread", content: <Web bg="#ffd9a8" h="Bread that takes two days" t="Four things go in: flour, water, salt and time. Most of the work is waiting."><svg viewBox="0 0 400 170" style={{ width: "100%", maxWidth: 520 }} aria-hidden><path d="M20 160q-10-110 100-120h160q110 10 100 120z" fill="#b5591c" /><path d="M110 60l30 70M180 50l30 80M250 54l30 76" stroke="#ffd9a8" strokeWidth="11" strokeLinecap="round" /></svg></Web> },
  { id: "tram", title: "Tram times", content: <Web bg="#0b7a50" ink="#fff" h="Line 4 in three minutes" t="From Mill Street to the harbour. The one after that comes at 14:21."><svg viewBox="0 0 400 130" style={{ width: "100%", maxWidth: 520 }} aria-hidden><rect x="10" y="14" width="380" height="92" rx="20" fill="#ffd21f" />{range(5).map((i) => <rect key={i} x={30 + i * 70} y="30" width="54" height="36" rx="6" fill="#0b3d2a" />)}<circle cx="90" cy="108" r="15" fill="#111113" /><circle cx="310" cy="108" r="15" fill="#111113" /></svg></Web> },
  { id: "chair", title: "A chair to keep", content: <Web bg="#fff" h="One chair, oak, 240 €" t="Made in the week you order it. Sit on it for a hundred days first."><svg viewBox="0 0 300 200" style={{ width: "100%", maxWidth: 360 }} aria-hidden><path d="M90 10h110v16H90zM90 10h14v180H90zM186 10h14v180h-14zM90 60h110v14H90z" fill="#c2570c" /><path d="M74 104h150v18H74zM210 118h14v72h-14zM74 118h14v72H74z" fill="#8f3e06" /></svg></Web> },
  { id: "moon", title: "Moon tonight", content: <Web bg="#16144a" ink="#fff" h="Nearly full" t="Up at 20:48 in the east. Clear until two, then clouds."><svg viewBox="0 0 200 200" style={{ width: 220 }} aria-hidden><circle cx="100" cy="100" r="90" fill="#f3ead6" /><circle cx="70" cy="80" r="18" fill="#dccfb2" /><circle cx="126" cy="126" r="26" fill="#dccfb2" /><circle cx="128" cy="62" r="10" fill="#dccfb2" /></svg></Web> },
  { id: "swim", title: "Pool, lane 2", content: <Web bg="#17b3cf" h="Lane 2 is free until noon" t="The water has 27 degrees. Bring a towel, we have caps." /> },
];
const EXTRA = [["Cat names", "#ffd0dc", "Four good names for a cat", "Biscuit, Otto, Mrs Plum and Tuesday."], ["Old maps", "#e7dcc0", "How people drew the sea", "Mostly blue, sometimes with a monster in it."], ["Radio", "#ff7a45", "Something is always on", "Jazz from Oslo until six."]] as const;
function Kept(p: Partial<TabGridProps>) {
  const [tabs, setTabs] = useState(TABS);
  const [made, setMade] = useState(0);
  const add = () => {
    const [title, bg, h, t] = EXTRA[made % EXTRA.length]!, id = `new${made}`;
    setMade(made + 1);
    setTabs((all) => [...all, { id, title, content: <Web bg={bg} h={h} t={t} /> }]);
    return id;
  };
  return <TabGrid {...p} tabs={tabs} onClose={(id) => setTabs((all) => all.filter((x) => x.id !== id))} onAdd={add} />;
}

const VARIANTS = ["default", "dark", "grid", "warm"] as const;
const PAGE = {"default":"#b9c0cc","dark":"#0b0b0d","grid":"#b9c0cc","warm":"#c9b994"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", desk: "#2a2a30" }, grid: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", desk: "#dccfb2" } };

export function TabGridDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={820}><Kept key={v} start={v === "grid" ? undefined : "bread"} {...LOOK[v]} /></Stage>;
}
