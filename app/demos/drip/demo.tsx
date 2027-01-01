"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Drip } from "@/registry/drip/drip";

const list = (...l: string[]) => l.map((label) => ({ id: label, label }));
const THINGS = list("Alpine lakes", "Vinyl crackle", "Midnight ramen", "Origami cranes", "Desert rain");
const Plus = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" aria-hidden><path d="M12 4v16M4 12h16" /></svg>;

const VARIANTS = ["default", "dark", "colour", "side"] as const;

export function DripDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "dark" ? "#0e0e10" : v === "colour" ? "#fff4ef" : "#f8f7f3"} dark={v === "dark"} width={v === "side" ? 420 : 300}>
      {/* Room for the open panel. */}
      <div style={{ minHeight: 306, textAlign: v === "side" ? "right" : "center" }}>
        {v === "default" ? <Drip title="Random things" items={THINGS} /> : null}
        {v === "dark" ? <Drip dark title="Random things" items={THINGS} /> : null}
        {v === "colour" ? <Drip ink="#f0502a" icon={Plus} title="Create" items={list("Page", "Board", "Recording", "Upload")} /> : null}
        {v === "side" ? <Drip align="right" width={250} title="Random things" items={THINGS} /> : null}
      </div>
    </Stage>
  );
}
