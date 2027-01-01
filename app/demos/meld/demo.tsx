"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Meld } from "@/registry/meld/meld";

const TWO = [{ id: "1", label: "Tab 1" }, { id: "2", label: "Tab 2" }];
const words = (...l: string[]) => l.map((label) => ({ id: label, label }));

const VARIANTS = ["default", "four", "dark", "colour"] as const;

export function MeldDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "dark" ? "#0e0e10" : v === "colour" ? "#f4f6ff" : "#f8f7f3"} dark={v === "dark"} width={v === "four" ? 440 : 300}>
      {v === "default" ? <Meld label="Example" tabs={TWO} /> : null}
      {v === "four" ? <Meld label="Range" width={440} tabs={words("Day", "Week", "Month", "Year")} defaultValue="Week" /> : null}
      {v === "dark" ? <Meld dark label="Example" tabs={TWO} /> : null}
      {v === "colour" ? <Meld label="Plan" ink="#2f5bff" tabs={words("Monthly", "Yearly")} style={{ background: "#e1e7ff" }} /> : null}
    </Stage>
  );
}
