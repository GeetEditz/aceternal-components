"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Handover } from "@/registry/handover/handover";

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round" } as const;
const REVIEW = <svg viewBox="0 0 24 24" {...line} style={{ color: "#3b7ddd" }}><rect x="2" y="2" width="13.500" height="13.500" rx="4" /><path d="M19 8.500a3 3 0 0 1 3 3V18a4 4 0 0 1-4 4h-6.500a3 3 0 0 1-3-3" /></svg>;
const CALL = <svg viewBox="0 0 24 24" {...line} style={{ color: "#2e9a74" }}><rect x="1.500" y="5" width="14" height="14" rx="4" /><path d="M15.500 10.500 22 7v10l-6.500-3.500" /></svg>;
const VARIANTS = ["default", "shift", "colour", "narrow"] as const;

export function HandoverDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg="#ffffff" width={v === "narrow" ? 320 : 530}>
      {v === "default" || v === "narrow" ? <Handover title="Wednesday, 18 March" start={600} end={660} parts={[{ title: "Design review", color: "#264f86", ground: "#dfe8fc", icon: REVIEW }, { title: "Client call", color: "#1f5a48", ground: "#ddefe7", icon: CALL }]} /> : null}
      {v === "shift" ? <Handover title="Front desk, Friday" start={480} end={1200} step={30} min={120} defaultValue={840} parts={[{ title: "Ada", color: "#7a3410", ground: "#ffe6d3" }, { title: "Bruno", color: "#4b2a86", ground: "#e9e1ff" }]} /> : null}
      {v === "colour" ? <Handover title="One hour before lunch" start={660} end={720} defaultValue={700} ink="#3b1022" parts={[{ title: "Deep work", color: "#8f1743", ground: "#ffdbe6" }, { title: "Email", color: "#6b5200", ground: "#fff0b3" }]} /> : null}
    </Stage>
  );
}
