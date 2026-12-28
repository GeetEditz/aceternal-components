"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { SlashMenu, type Block, type SlashMenuProps } from "@/registry/slashmenu/slashmenu";

const LINES: Block[] = [
  { id: "a", kind: "title", text: "Moving day" }, { id: "b", kind: "text", text: "Everything we need to do before the van comes at nine." }, { id: "c", kind: "todo", text: "Pack the kitchen", done: true }, { id: "d", kind: "todo", text: "Take the lamps down" }, { id: "e", kind: "todo", text: "Give the keys to Mina" },
  { id: "f", kind: "note", text: "The lift is out of order. Heavy boxes go first." }, { id: "g", kind: "text", text: "" },
];

function Kept(p: Partial<SlashMenuProps>) {
  const [v, setV] = useState(LINES);
  return <SlashMenu {...p} value={v} onChange={setV} style={{ minHeight: 520 }} />;
}

const VARIANTS = ["default", "dark", "few", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","few":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#6f88ff" }, few: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function SlashMenuDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={700}><Kept key={v} kinds={v === "few" ? ["text", "todo", "bullet"] : undefined} {...LOOK[v]} /></Stage>;
}
