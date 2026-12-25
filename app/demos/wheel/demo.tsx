"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Wheel, type WheelColumn, type WheelProps } from "@/registry/wheel/wheel";

const count = (n: number) => Array.from({ length: n }, (_, i) => String(i));
const TIMER: WheelColumn[] = [{ id: "h", label: "hours", values: count(24) }, { id: "m", label: "min", values: count(60) }, { id: "s", label: "sec", values: count(60) }];
const CLOCK: WheelColumn[] = [{ id: "h", label: "h", values: count(24) }, { id: "m", label: "min", values: count(60).map((v) => v.padStart(2, "0")) }];
function Kept({ start, ...p }: Omit<WheelProps, "value" | "onChange"> & { start: number[] }) {
  const [value, setValue] = useState(start);
  return <Wheel {...p} value={value} onChange={setValue} />;
}

const VARIANTS = ["default", "dark", "time", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","time":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, time: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function WheelDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={460}><Kept key={v} columns={v === "time" ? CLOCK : TIMER} start={v === "time" ? [7, 30] : [1, 25, 0]} {...LOOK[v]} /></Stage>;
}
