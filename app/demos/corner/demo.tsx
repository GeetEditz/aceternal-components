"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Corner } from "@/registry/corner/corner";

const Caller = () => <svg viewBox="0 0 150 100" preserveAspectRatio="xMidYMid slice" aria-hidden><rect width="150" height="100" fill="#ffb3c7" /><path d="M0 0h42v100H0z" fill="#ff8fab" /><rect x="104" y="14" width="32" height="38" rx="2" fill="#cfeaf7" /><path d="M120 14v38M104 33h32" stroke="#fff" strokeWidth="3" /><path d="M36 104c3-34 75-34 78 0z" fill="#1f3bff" /><path d="M46 78V46a29 29 0 0 1 58 0v32z" fill="#4b2a17" /><rect x="67" y="62" width="16" height="18" fill="#e5ab80" /><circle cx="75" cy="48" r="21" fill="#f0bd95" /><path d="M52 47c0-37 46-37 46 0-9-2-14-7-17-14-5 9-15 14-29 14z" fill="#4b2a17" /><circle cx="67" cy="50" r="2.400" fill="#1a1410" /><circle cx="83" cy="50" r="2.400" fill="#1a1410" /><path d="M68 58q7 6 14 0" stroke="#1a1410" strokeWidth="2.400" fill="none" strokeLinecap="round" /></svg>;
const Recipe = () => <div style={{ minHeight: "100%", background: "#fff6d6", color: "#2b1a08", padding: "clamp(24px, 6%, 56px)", boxSizing: "border-box" }}><h3 style={{ margin: 0, fontSize: "clamp(38px, 7vw, 72px)", lineHeight: 0.95, letterSpacing: "-.055em", fontWeight: 700, maxWidth: "8em" }}>Pancakes for four</h3><ol style={{ margin: "24px 0 0", padding: "0 0 0 22px", listStyle: "decimal", fontSize: 19, lineHeight: 1.45, maxWidth: "24em", display: "grid", gap: 10 }}><li>Mix 250 g of flour with half a litre of milk.</li><li>Add three eggs, one after another, and a pinch of salt.</li><li>Leave it alone for twenty minutes. This matters.</li><li>Hot pan, a little butter, thin layer.</li><li>Turn it when the edge lets go by itself.</li></ol></div>;


const VARIANTS = ["default", "dark", "tall", "warm"] as const;
const PAGE = {"default":"#b9c0cc","dark":"#121214","tall":"#b9c0cc","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { accent: "#8ea2ff" }, tall: {}, warm: { accent: "#b8380e" } };

export function CornerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={820}><Corner key={v} behind={<Recipe />} label="Call with Ana" {...(v === "tall" ? { ratio: 0.72, sizes: [130, 200] as [number, number] } : {})} {...LOOK[v]}><Caller /></Corner></Stage>;
}
