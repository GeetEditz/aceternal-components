"use client";

import { useState, type ReactNode, type CSSProperties } from "react";
import { Stage, StageButton } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { SwipeRow, type SwipeRowProps } from "@/registry/swiperow/swiperow";

const MAIL = [
  { id: "1", from: "Mara Lind", sub: "The keys are under the blue pot", at: "09:41" }, { id: "2", from: "North Garden", sub: "Your apple tree is ready to pick up", at: "08:20" },
  { id: "3", from: "Otto", sub: "Saturday, from ten. Are you coming?", at: "Yesterday" }, { id: "4", from: "City Library", sub: "Two books are due on Friday", at: "Yesterday" },
];
const line = (d: string, more?: ReactNode) => <svg viewBox="0 0 26 26" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} />{more}</svg>;
function Kept({ one, ...look }: { one: boolean } & Partial<SwipeRowProps>) {
  const [list, set] = useState(MAIL);
  const [read, setRead] = useState<string[]>(["3"]);
  const [flag, setFlag] = useState<string[]>([]);
  return (
    <>
      <SwipeRow
        {...look}
        items={list.map((m) => ({ id: m.id, name: `${m.from}: ${m.sub}`, content: <div style={{ display: "grid", gridTemplateColumns: "14px 1fr auto", gap: "2px 10px", padding: "17px 10px 17px 4px" }}><i style={{ width: 10, height: 10, borderRadius: 5, marginTop: 6, background: read.includes(m.id) ? "transparent" : "var(--dot)" }} /><b style={{ fontWeight: 650 }}>{m.from}{flag.includes(m.id) ? <i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: "#b36200", marginLeft: 8 }} /> : null}</b><span style={{ fontSize: 15 }}>{m.at}</span><span style={{ gridColumn: "2 / 4" }}>{m.sub}</span></div> }))}
        lead={one ? undefined : { id: "read", label: "Read", color: "#1f3bff", icon: line("M3 7.500h20v13H3zM3 8l10 7.500L23 8") }}
        actions={[...(one ? [] : [{ id: "flag", label: "Flag", color: "#b36200", icon: line("M6 23V4h13l-3 5 3 5H6") }]), { id: "bin", label: "Delete", color: "#d3261a", removes: true, icon: line("M4 7h18M10 7V4h6v3M6 7l1.200 15h11.600L20 7") }]}
        onAction={(id, a) => { const t = (l: string[]) => (l.includes(id) ? l.filter((q) => q !== id) : [...l, id]); if (a === "bin") set((l) => l.filter((m) => m.id !== id)); else if (a === "flag") setFlag(t); else setRead(t); }}
      />
      {list.length < 4 ? <StageButton onClick={() => set(MAIL)}>Bring them back</StageButton> : null}
    </>
  );
}

const VARIANTS = ["default", "dark", "one", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","one":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, one: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function SwipeRowDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={520}><div style={{ "--dot": v === "dark" ? "#7d91ff" : "#1f3bff" } as CSSProperties}><Kept key={v} one={v === "one"} {...LOOK[v]} /></div></Stage>;
}
