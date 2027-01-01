"use client";

import { useState } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Tearoff } from "@/registry/tearoff/tearoff";

const VARIANTS = ["default", "dark", "german", "page"] as const;
const PAGE = { default: "#e6e4dd", dark: "#131315", german: "#c9d8d0", page: "#f2c6b4" };
const nth = (d: Date) => Math.round((+d - +new Date(d.getFullYear(), 0, 1)) / 864e5) + 1;
const SUPPER = [["Leek and potato soup", "#3f7a4f"], ["Tomato rice", "#d5402b"], ["Lentils with lemon", "#b8791a"], ["Mushroom pie", "#6b4a35"], ["Fish and peas", "#2b6cb0"], ["Pizza from the corner", "#c2314e"], ["Whatever is left", "#5b5b66"]] as const;

export function TearoffDemo() {
  const v = useVariant(VARIANTS);
  const [day, setDay] = useState(() => new Date());
  if (!v) return null;
  const all = { value: day, onChange: setDay, size: 300, style: { margin: "0 auto" } };
  const away = day.toDateString() !== new Date().toDateString();
  return (
    <Stage bg={PAGE[v]} dark={v === "dark"} width={340}>
      {v === "default" ? <Tearoff {...all} note={(d) => `Day ${nth(d)}`} /> : null}
      {v === "dark" ? <Tearoff {...all} paper="#26262a" ink="#f4f4f5" red="#ff6b5e" bar="#050506" note={(d) => `Day ${nth(d)}`} /> : null}
      {v === "german" ? <Tearoff {...all} locale="de-DE" bar="#1f4d3c" note={(d) => `Noch ${(d.getFullYear() % 4 ? 365 : 366) - nth(d)} Tage`} /> : null}
      {v === "page" ? (
        <Tearoff {...all} bar="#7a2f1d" page={(d) => {
          const [dish, color] = SUPPER[d.getDay()]!;
          return (
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "10% 9% 9%", boxSizing: "border-box", background: color, color: "#fff", letterSpacing: "-.03em" }}>
              <span style={{ fontSize: "5.500cqw", fontWeight: 550, letterSpacing: "-.01em" }}>{d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</span>
              <b style={{ fontSize: "17cqw", lineHeight: 0.98, fontWeight: 650, letterSpacing: "-.05em" }}>{dish}</b>
            </div>
          );
        }} />
      ) : null}
      <div style={{ textAlign: "center", marginTop: 36 }}>
        <button type="button" onClick={() => setDay(new Date())} style={{ height: 42, padding: "0 18px", border: 0, borderRadius: 21, background: "var(--soft)", color: "inherit", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer", opacity: away ? 1 : 0, visibility: away ? "visible" : "hidden", transition: "opacity .25s" }}>Back to today</button>
      </div>
    </Stage>
  );
}
