"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { SaveDate } from "@/registry/savedate/savedate";

const VARIANTS = ["default", "event", "colour", "small"] as const;
const PARTY = { title: "Mei turns forty", start: new Date(2027, 4, 22, 19, 0), end: new Date(2027, 4, 22, 23, 30), place: "Mill Lane 4, fifth floor" };

export function SaveDateDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg="#f5f5f5" width={560}>
      <div style={{ display: "grid", justifyItems: "center" }}>
        {v === "default" ? <SaveDate size={112} /> : null}
        {v === "event" ? <SaveDate size={112} event={PARTY} before="22 May, 7 pm">Mei turns forty</SaveDate> : null}
        {v === "colour" ? <SaveDate size={112} from="#ff9d8a" to="#3fc48c" before="Remind me" after="I will remind you">Water the figs</SaveDate> : null}
        {v === "small" ? <SaveDate size={72} /> : null}
      </div>
    </Stage>
  );
}
