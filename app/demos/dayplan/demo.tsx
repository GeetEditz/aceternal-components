"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { DayPlan, type DayPlanProps, type PlanEvent } from "@/registry/dayplan/dayplan";

const PLAN: PlanEvent[] = [{ id: "a", title: "Swim", start: 495, end: 555, color: "#0a7f86" }, { id: "b", title: "Kitchen drawings", start: 585, end: 705, color: "#1f3bff" }, { id: "c", title: "Call with Mina", start: 630, end: 675, color: "#c81e5b" }, { id: "d", title: "Lunch outside", start: 735, end: 795, color: "#c2570c" }, { id: "e", title: "Site visit, Mill Street", start: 840, end: 960, color: "#0b7a50" }];
function Kept(p: Partial<DayPlanProps>) {
  const [events, setEvents] = useState(PLAN);
  return <DayPlan now={812} {...p} events={events} onChange={setEvents} />;
}

const VARIANTS = ["default", "dark", "fine", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","fine":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, fine: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function DayPlanDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={560}><Kept key={v} {...(v === "fine" ? { snap: 5, hour: 96, to: 16 } : {})} {...LOOK[v]} /></Stage>;
}
