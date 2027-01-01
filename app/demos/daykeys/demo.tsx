"use client";

import { useEffect, useState } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { DayKeys } from "@/registry/daykeys/daykeys";

const VARIANTS = ["default", "taken", "colour", "small"] as const;
const name = (back: number) => { const d = new Date(); d.setDate(d.getDate() - back); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-"); };

function Swims() {
  const [days, setDays] = useState<string[]>();
  useEffect(() => setDays([name(1), name(2), name(4), name(7)]), []);
  return (
    <div>
      <DayKeys size={128} accent="#0a6cff" label="Swims" taken={days ?? []} onTakenChange={setDays} />
      <p style={{ margin: "14px 0 0", textAlign: "center", fontSize: 17, fontWeight: 560, letterSpacing: "-.014em" }}>{days?.length ?? 0} swims</p>
    </div>
  );
}

export function DayKeysDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg="#f5f5f5" width={v === "small" ? 380 : 900}>
      {v === "default" ? <DayKeys size={136} /> : null}
      {v === "taken" ? <Swims /> : null}
      {v === "colour" ? <DayKeys size={136} accent="#0b9a58" locale="de-DE" label="Tag" /> : null}
      {v === "small" ? <DayKeys size={92} accent="#17171a" /> : null}
    </Stage>
  );
}
