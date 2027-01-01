"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Daystack, type DaystackEvent } from "@/registry/daystack/daystack";

const WEEK: DaystackEvent[] = [
  { id: "a", title: "Daily workout", day: 1, hour: 9, hours: 2, color: "#e9ee00", note: "daily" },
  { id: "b", title: "Brunch with friends", day: 0, hour: 11, hours: 2, color: "#e3e3e5", note: "every two weeks" },
  { id: "c", title: "Product showcase", day: 3, hour: 11, hours: 2, color: "#b897ff" },
  { id: "d", title: "Email and admin", day: 4, hour: 9, hours: 1, color: "#e3e3e5", note: "daily" },
  { id: "e", title: "Product launch", day: 4, hour: 10, hours: 2, color: "#16c0ff" },
  { id: "f", title: "Tea with Julia", day: 6, hour: 13, hours: 2, color: "#10a069" },
];

const SOFT = ["#ffd9c7", "#d9e6ff", "#dff3d8", "#ffeaa8", "#eadcff", "#cfeeee"];
const QUIET = WEEK.map((e, i) => ({ ...e, color: SOFT[i]! }));
const PILE = WEEK.map((e, i) => (i < 2 || i > 4 ? { ...e, day: 3, hour: 11 } : e));

const VARIANTS = ["default", "pile", "quiet", "short"] as const;

export function DaystackDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const all = { start: "2026-08-23", today: "2026-08-27" };
  return (
    <Stage bg={v === "quiet" ? "#eceae4" : "#dfe3e6"} width={940}>
      <div style={{ borderRadius: 16, overflow: "hidden", boxShadow: "0 24px 50px -24px #0005" }}>
        {v === "default" ? <Daystack {...all} defaultEvents={WEEK} /> : null}
        {v === "pile" ? <Daystack {...all} defaultEvents={PILE} /> : null}
        {v === "quiet" ? <Daystack {...all} defaultEvents={QUIET} /> : null}
        {v === "short" ? <Daystack {...all} from={9} to={13} row={84} defaultEvents={WEEK.slice(0, 5)} /> : null}
      </div>
    </Stage>
  );
}
