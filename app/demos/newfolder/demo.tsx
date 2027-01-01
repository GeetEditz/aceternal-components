"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { NewFolder, type Folder } from "@/registry/newfolder/newfolder";

import { CARDS } from "./cards";

const VARIANTS = ["default", "dark", "colour", "small"] as const;
const LOOK: Record<(typeof VARIANTS)[number], Partial<ComponentProps<typeof NewFolder>>> = {
  default: {},
  dark: { paper: "#2c2c31", back: "#45454c", ink: "#f5f5f6", accent: "#f5f5f6", accentInk: "#17171a" },
  colour: { paper: "#ffe9b0", back: "#f5b93a", ink: "#3b2500", accent: "#3b2500", accentInk: "#ffe9b0" },
  small: { size: 200 },
};
const FIRST: Folder[] = [
  { id: "coast", name: "Coast by bus", works: [CARDS[0], CARDS[1], CARDS[2]] },
  { id: "north", name: "Up north", works: [CARDS[3], CARDS[8]] },
  { id: "south", name: "Too hot", works: [CARDS[6], CARDS[5], CARDS[7]] },
];

/** Folders for journeys. The postcards find their way into a new one by themselves. */
function Trips({ first, ...look }: { first: Folder[] } & Partial<ComponentProps<typeof NewFolder>>) {
  const [trips, setTrips] = useState(first);
  const timers = useRef<number[]>([]);
  useEffect(() => { const t = timers.current; return () => t.forEach(clearTimeout); }, []);
  const make = (name: string) => {
    const n = trips.length, id = name + n;
    setTrips([...trips, { id, name, works: [] }]);
    [0, 1, 2].forEach((i) => timers.current.push(window.setTimeout(() => setTrips((t) => t.map((f) => (f.id === id ? { ...f, works: [...f.works!, CARDS[(n * 3 + i) % CARDS.length]] } : f))), 950 + i * 650)));
  };
  return <NewFolder folders={trips} onCreate={make} label="New trip" placeholder="Where to?" count={(n) => (n ? `${n} ${n === 1 ? "postcard" : "postcards"}` : "Empty")} {...look} />;
}

export function NewFolderDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={v === "dark" ? "#151517" : "#ffffff"} width={v === "small" ? 860 : 640}><Trips first={v === "small" ? FIRST : FIRST.slice(0, 1)} {...LOOK[v]} /></Stage>;
}
