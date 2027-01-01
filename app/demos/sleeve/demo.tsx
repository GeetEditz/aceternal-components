"use client";

import { useState } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Sleeve } from "@/registry/sleeve/sleeve";

import { Arcs, Bars, Hills, Label } from "./art";

const VARIANTS = ["default", "dark", "colour", "crate"] as const;
const PAGE = { default: "#dfe3e0", dark: "#121214", colour: "#f6d9d0", crate: "#eceae4" };
const WEATHER = { a: "#123c36", b: "#2f7f6b", c: "#f3e9d2" }, BUSES = { a: "#1b1a4b", b: "#5b4be0", c: "#ffb86b" }, PIANO = { a: "#b3261e", b: "#8c1a14", c: "#ffdcc9" };

export function SleeveDemo() {
  const v = useVariant(VARIANTS);
  const [out, setOut] = useState(0);
  if (!v) return null;
  const mid = { margin: "0 auto" };
  return (
    <Stage bg={PAGE[v]} dark={v === "dark"} width={v === "crate" ? 1000 : 640}>
      {v === "default" ? <Sleeve size={390} title="Slow Weather by Inland Sea" cover={<Hills {...WEATHER} />} label={<Label {...WEATHER} name="Slow Weather" />} style={mid} /> : null}
      {v === "dark" ? <Sleeve size={390} title="Night Buses by Ottoline" cover={<Arcs {...BUSES} />} label={<Label a={BUSES.a} c={BUSES.c} name="Night Buses" />} vinyl="#232327" defaultOpen style={mid} /> : null}
      {v === "colour" ? <Sleeve size={390} title="Upstairs Piano by Mira Holt" cover={<Bars {...PIANO} />} label={<Label a={PIANO.a} c={PIANO.c} name="Upstairs Piano" />} vinyl="#d2483a" speed={45} defaultOpen style={mid} /> : null}
      {v === "crate" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))", gap: 40 }}>
          <Sleeve size={200} title="Slow Weather" cover={<Hills {...WEATHER} />} label={<Label {...WEATHER} name="Slow Weather" />} open={out === 1} onOpenChange={(o) => setOut(o ? 1 : 0)} style={mid} />
          <Sleeve size={200} title="Night Buses" cover={<Arcs {...BUSES} />} label={<Label a={BUSES.a} c={BUSES.c} name="Night Buses" />} open={out === 2} onOpenChange={(o) => setOut(o ? 2 : 0)} style={mid} />
          <Sleeve size={200} title="Upstairs Piano" cover={<Bars {...PIANO} />} label={<Label a={PIANO.a} c={PIANO.c} name="Upstairs Piano" />} open={out === 3} onOpenChange={(o) => setOut(o ? 3 : 0)} style={mid} />
        </div>
      ) : null}
    </Stage>
  );
}
