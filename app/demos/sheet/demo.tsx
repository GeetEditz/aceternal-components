"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Sheet, type SheetProps } from "@/registry/sheet/sheet";

const ROWS = [["Monday", "Week 1", "120", "8.50"], ["Tuesday", "Week 2", "135", "8.75"], ["", "", "150", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]];
const COLUMNS = [{ name: "Day", width: 140 }, { name: "Plan" }, { name: "Loaves" }, { name: "Price" }];
function Kept(p: Partial<SheetProps>) {
  const [rows, setRows] = useState(ROWS);
  return <Sheet label="Bakery" start={[0, 0, 1, 1]} {...p} columns={COLUMNS} value={rows} onChange={setRows} />;
}

const VARIANTS = ["default", "dark", "numbers", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","numbers":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#3ddc84" }, numbers: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function SheetDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={640}><Kept key={v} {...(v === "numbers" ? { start: [0, 2, 2, 2] as [number, number, number, number] } : {})} {...LOOK[v]} /></Stage>;
}
