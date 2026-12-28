"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { BottomSheet, type BottomSheetProps } from "@/registry/bottomsheet/bottomsheet";

const Town = () => <svg viewBox="0 0 640 700" preserveAspectRatio="xMidYMid slice"><rect width="640" height="700" fill="#f2efe8" /><path d="M-20 120C120 150 180 60 330 90s180 120 340 80v-190H-20z" fill="#a9d8ec" /><path d="M380 330h180v150H380zM40 470h130v120H40z" fill="#c6e3b2" rx="12" /><g stroke="#fff" strokeWidth="20" fill="none"><path d="M-20 250L660 210M-20 430l680-40M-20 640l680-50M120 100l60 620M330 80l30 640M540 160l-10 560" /></g><g stroke="#fff" strokeWidth="9" fill="none"><path d="M-20 340l680-30M-20 540l680-40M230 90l40 620M440 110v600M30 200l30 500" /></g><path d="M-20 560C160 500 260 520 350 400S520 260 660 270" stroke="#ffd36b" strokeWidth="24" fill="none" /><g><circle cx="345" cy="290" r="26" fill="#e5273a" /><path d="M329 306l16 26 16-26z" fill="#e5273a" /><path d="M336 284h15v7a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6zM351 286h3a3 3 0 0 1 0 6h-3" fill="none" stroke="#fff" strokeWidth="2.600" /></g><circle cx="215" cy="410" r="19" fill="#fff" /><circle cx="215" cy="410" r="12" fill="#1f6bff" /></svg>;
const CAFES = [["Kaffee Nord", "Open until 18:00", "4 min", "#e5273a"], ["The Long Counter", "Open until 20:00", "6 min", "#1f3bff"], ["Mina's", "Closes in 30 minutes", "7 min", "#0b8f4d"], ["Bar Celeste", "Open until 23:00", "9 min", "#b91fc4"], ["Second Cup", "Open until 17:00", "11 min", "#a05a00"], ["Hafen 9", "Open until 19:00", "12 min", "#0b7a8f"], ["Paper and Beans", "Open until 18:30", "14 min", "#d9480f"], ["Studio Espresso", "Opens at 14:00", "15 min", "#444450"], ["Zum Kran", "Open until 22:00", "17 min", "#6a3bff"], ["Little Fern", "Open until 16:00", "18 min", "#2f7a1f"]];

function Kept(p: Partial<BottomSheetProps>) { const [v, setV] = useState(p.stops ? 0 : 1); const [got, setGot] = useState("");
  return <BottomSheet {...p} value={v} onChange={setV} behind={<Town />} stops={p.stops ?? [92, 0.5, 0.92]} label="Coffee nearby" style={{ borderRadius: 26 }}><div style={{ padding: "0 20px 24px" }}><h3 style={{ margin: 0, fontSize: 26, letterSpacing: "-.04em", fontWeight: 650 }}>Coffee nearby</h3><p style={{ fontSize: 16, padding: "2px 0 12px" }}>{got ? `Going to ${got}` : `${CAFES.length} places on foot`}</p>{CAFES.map(([n, o, d, c]) => <button key={n} type="button" onClick={() => setGot(n!)} style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", padding: "11px 0", border: 0, borderTop: "1px solid #8888883d", background: "none", textAlign: "left", cursor: "pointer", outlineOffset: -2 }}><span style={{ flex: "none", width: 46, height: 46, borderRadius: 14, background: c, color: "#fff", display: "grid", placeItems: "center", fontWeight: 650, fontSize: 20 }}>{n![0]}</span><span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", fontWeight: 600, fontSize: 17 }}>{n}</b><span>{o}</span></span><span style={{ fontWeight: 600 }}>{d}</span></button>)}</div></BottomSheet>; }

const VARIANTS = ["default", "dark", "two", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","two":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, two: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function BottomSheetDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={520}><Kept key={v} stops={v === "two" ? [0.32, 0.9] : undefined} {...LOOK[v]} /></Stage>;
}
