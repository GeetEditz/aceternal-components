"use client";

import { DemoMain } from "@/lib/demo-tile";
import { useVariant } from "@/lib/use-variant";
import { Pebbles, type Pebble } from "@/registry/pebbles/pebbles";

import { CHAPTERS, RECIPES } from "./recipes";

const VARIANTS = ["default", "light", "few", "letters"] as const;
const PAGE = { default: "#0c0c0e", light: "#ffffff", few: "#10231c", letters: "#1b1030" };
const TRIP = [{ id: "pack", title: "Pack", color: "#ffd84a" }, { id: "book", title: "Book", color: "#6fb7ff" }, { id: "home", title: "Before we go", color: "#ff8f6b" }];
const TODO: Pebble[] = [["pack", "Boots", "The brown ones"], ["pack", "Rain jackets", "All three"], ["pack", "Map", "Paper, no signal up there"], ["pack", "Flask", ""], ["pack", "Plasters", ""], ["book", "Night train", "Done, coach 12"], ["book", "Hut", "Two nights"], ["book", "Cable car", "Opens at 8:30"], ["book", "Supper", "Table by the stove"], ["home", "Figs", "Ask Jonas"], ["home", "Cat", "Ask Ada"], ["home", "Bins", "Tuesday"], ["home", "Keys", "Two doors down"]].map(([group, title, note]) => ({ id: title!, group: group!, title: title!, note }));

export function PebblesDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const book = { label: "Recipe book", items: RECIPES, groups: CHAPTERS, home: { title: "Tonight", note: "Lemon pasta, and the chard that is left over" }, count: (n: number) => `${n} recipes`, placeholder: "Search recipes", ground: PAGE[v] };
  return (
    <DemoMain style={{ height: "var(--tile, 100vh)", background: PAGE[v], fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      {v === "default" ? <Pebbles {...book} /> : null}
      {v === "light" ? <Pebbles {...book} home={{ ...book.home, color: "#17171a" }} /> : null}
      {v === "letters" ? <Pebbles {...book} font="Georgia, 'Times New Roman', serif" /> : null}
      {v === "few" ? <Pebbles label="Packing" items={TODO} groups={TRIP} home={{ title: "Friday", note: "Three days in the hills" }} placeholder="Search the list" ground={PAGE.few} /> : null}
    </DemoMain>
  );
}
