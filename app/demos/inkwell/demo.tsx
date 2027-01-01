"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Inkwell } from "@/registry/inkwell/inkwell";

const THINGS = ["Alpine lakes", "Vinyl crackle", "Midnight ramen", "Origami cranes", "Desert rain"];
const CITIES = ["Amsterdam", "Athens", "Barcelona", "Berlin", "Copenhagen", "Istanbul", "Kyoto", "Lisbon", "London", "Marrakesh", "Melbourne", "Mexico City", "Mumbai", "Naples", "Osaka", "Oslo", "Paris", "Rome", "Seoul", "Singapore", "Stockholm", "Tokyo", "Vienna", "Zurich"];

const VARIANTS = ["default", "dark", "colour", "cities"] as const;

export function InkwellDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "dark" ? "#0e0e10" : v === "colour" ? "#eefaf3" : "#f8f7f3"} dark={v === "dark"} width={440}>
      {/* Room for the results. */}
      <div style={{ minHeight: 312 }}>
        {v === "default" ? <Inkwell items={THINGS} placeholder="Search random things" /> : null}
        {v === "dark" ? <Inkwell dark items={THINGS} placeholder="Search random things" /> : null}
        {v === "colour" ? <Inkwell ink="#0c5c3c" items={THINGS} placeholder="Search random things" /> : null}
        {v === "cities" ? <Inkwell items={CITIES} max={4} placeholder="Where to?" empty="No city by that name" /> : null}
      </div>
    </Stage>
  );
}
