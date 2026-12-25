"use client";

import { useState } from "react";
import { Stage, StageButton } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Departures, type BoardColumn, type DeparturesProps } from "@/registry/departures/departures";

const BOARDS = [
  [["10:04", "Tallinn", "2", "Now"], ["10:12", "Riga", "5", "On time"], ["10:25", "Helsinki", "1", "On time"], ["10:40", "Oslo", "7", "10 late"], ["11:02", "Vilnius", "3", "On time"]],
  [["10:12", "Riga", "5", "Now"], ["10:25", "Helsinki", "1", "On time"], ["10:40", "Oslo", "8", "10 late"], ["11:02", "Vilnius", "3", "On time"], ["11:15", "Stockholm", "4", "On time"]],
  [["10:25", "Helsinki", "1", "Now"], ["10:50", "Oslo", "8", "On time"], ["11:02", "Vilnius", "3", "On time"], ["11:15", "Stockholm", "4", "On time"], ["11:30", "Warsaw", "2", "On time"]],
];
const COLUMNS: BoardColumn[] = [{ label: "Time", size: 5 }, { label: "To", size: 9 }, { label: "Gate", size: 1, color: "#ffd34d", minor: true }, { label: "Status", size: 7, color: "#ffd34d", minor: true }];
function Kept(p: Partial<DeparturesProps>) {
  const [i, setI] = useState(0);
  return <><Departures {...p} columns={COLUMNS} rows={BOARDS[i % 3]!} /><StageButton onClick={() => setI(i + 1)}>Next train</StageButton></>;
}

const VARIANTS = ["default", "dark", "slow", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#0b0b0d","slow":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: { ink: "#111113", paper: "#ffffff" }, dark: { ink: "#ffffff", paper: "#0b0b0d", accent: "#26262b" }, slow: { ink: "#111113", paper: "#ffffff" }, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#7a2c12" } };

export function DeparturesDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={900}><Kept key={v} {...LOOK[v]} turn={v === "slow" ? 0.18 : undefined} /></Stage>;
}
