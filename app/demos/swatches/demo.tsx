"use client";

import { useState, type ComponentProps } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Swatches, type Shade } from "@/registry/swatches/swatches";

const strip = (id: string, title: string, s: string) => ({ id, title, shades: s.split(",").map((x) => { const [name, color] = x.trim().split("#"); return { name: name!.trim(), color: `#${color}` }; }) });
const PAINT = [
  strip("white", "Whites", "Salt #f7f5ef, Linen #ece7da, Oat #ddd3bd, Husk #c9bb9c, Burlap #ab9a78"),
  strip("yellow", "Yellows", "Custard #ffeeb0, Butter #ffdf78, Yolk #ffc933, Mustard #dfa012, Brass #a8760c"),
  strip("orange", "Oranges", "Melon #ffd3b5, Apricot #ffac76, Clay pot #f47c3c, Brick #c9511f, Rust #8f3512"),
  strip("red", "Reds", "Blush #ffcfca, Shrimp #ff988f, Poppy #ee4a41, Cherry #bb1f2a, Port #74121e"),
  strip("pink", "Pinks", "Petal #ffd9e8, Peony #ffa9cb, Beet #e0578f, Berry #a92a63, Fig #64193f"),
  strip("violet", "Violets", "Mist #e3dcff, Lilac #bfb0fb, Iris #8a73ec, Plum #5a40b8, Ink #33236f"),
  strip("blue", "Blues", "Frost #d3e8ff, Shallows #94c5ff, Pool #3f8df2, Harbour #1c58bd, Night swim #123168"),
  strip("green", "Greens", "Mint #d2f2de, Pea #95daae, Fern #3fa869, Bottle #1c6e45, Pine #113f2b"),
  strip("grey", "Greys", "Cloud #eceef0, Pebble #cdd1d6, Slate #8f959e, Lead #545962, Soot #202226"),
];
const light = (c: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]; return r * 0.3 + g * 0.59 + b * 0.11 > 135; };


/* "tile" is for the home page: the deck, without the wall. */
const VARIANTS = ["default", "folded", "few", "small", "tile"] as const;
const LOOK: Record<(typeof VARIANTS)[number], Partial<ComponentProps<typeof Swatches>>> = {
  default: {},
  folded: { defaultOpen: false },
  few: { strips: [PAINT[2]!, PAINT[4]!, PAINT[6]!, PAINT[7]!], spread: 52 },
  small: { size: 340, paper: "#1d1d20", ink: "#f4f4f5" },
  tile: {},
};

/** The wall takes the colour you press. */
function Wall({ plain, ...look }: { plain: boolean } & Partial<ComponentProps<typeof Swatches>>) {
  const [c, setC] = useState<Shade>({ name: "Harbour", color: "#1c58bd" });
  const dark = !plain && !light(c.color);
  return (
    <div style={{ minHeight: "var(--tile, 100vh)", transition: "background-color .6s, color .3s", background: plain ? "#f1f1ef" : c.color, color: dark ? "#fff" : "#111113" }}>
      <Stage bg="transparent" dark={dark} width={560}>
        <Swatches strips={PAINT} value={c.color} onChange={setC} label="Wall colours" {...look} style={{ margin: "0 auto" }} />
        <p style={{ margin: "2px 0 0", fontSize: 30, fontWeight: 620, letterSpacing: "-.045em", textAlign: "center" }}>{c.name}</p>
      </Stage>
    </div>
  );
}

export function SwatchesDemo() {
  const v = useVariant(VARIANTS);
  return v ? <Wall key={v} plain={v === "tile"} {...LOOK[v]} /> : null;
}
