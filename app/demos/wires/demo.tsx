"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Wires, type WireLink, type WireNode, type WiresProps } from "@/registry/wires/wires";

const NODES: WireNode[] = [
  { id: "form", title: "New order", x: 16, y: 48, color: "#0b8f4d", out: ["Order"] }, { id: "ask", title: "Over 50 euros?", x: 280, y: 136, color: "#1f3bff", in: ["Order"], out: ["Yes", "No"] },
  { id: "gift", title: "Add a gift", x: 552, y: 32, color: "#b91fc4", in: ["Order"], out: ["Order"] }, { id: "mail", title: "Send a mail", x: 808, y: 144, color: "#e5273a", in: ["Order"], out: [] }, { id: "list", title: "Note it down", x: 552, y: 288, color: "#a05a00", in: ["Order"], out: ["Row"] },
];
const LINKS: WireLink[] = [{ from: ["form", 0], to: ["ask", 0] }, { from: ["ask", 0], to: ["gift", 0] }, { from: ["gift", 0], to: ["mail", 0] }];

function Kept(p: Partial<WiresProps>) { const [n, setN] = useState(NODES); const [l, setL] = useState(LINKS); return <Wires {...p} nodes={n} onNodes={setN} links={l} onLinks={setL} height={440} />; }

const VARIANTS = ["default", "dark", "still", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","still":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#8ea2ff" }, still: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function WiresDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={1040}><Kept key={v} running={v !== "still"} {...LOOK[v]} /></Stage>;
}
