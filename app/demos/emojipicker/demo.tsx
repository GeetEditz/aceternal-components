"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { EmojiPicker, type EmojiGroup, type EmojiPickerProps } from "@/registry/emojipicker/emojipicker";

const OWN: EmojiGroup[] = [{ id: "signs", name: "Answers", items: [["👍*", "yes"], ["👎*", "no"], ["🤷*", "no idea"], ["👀", "looking"], ["✅", "done"], ["⏳", "later"]] }, { id: "food", name: "Lunch", items: [["🍕", "pizza"], ["🍜", "noodles"], ["🥗", "salad"], ["🌮", "tacos"], ["🍣", "sushi"], ["🍔", "burger"]] }];

function Kept(p: Partial<EmojiPickerProps>) { const [text, setText] = useState("Shipped it "); const [tone, setTone] = useState(0); const [last, setLast] = useState(["🎉", "🚀", "👀", "✅"]);
  return <><p aria-live="polite" style={{ margin: "0 0 14px", padding: "14px 18px", borderRadius: 18, background: "#8888882b", fontSize: 19, minHeight: 28, overflowWrap: "anywhere" }}>{text}</p><EmojiPicker {...p} tone={tone} onTone={setTone} recent={p.groups ? undefined : last} onPick={(e) => { setText((t) => t + e); setLast((l) => [e, ...l.filter((x) => x !== e)].slice(0, 16)); }} /></>; }

const VARIANTS = ["default", "dark", "own", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","own":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, own: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function EmojiPickerDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={420}><Kept key={v} groups={v === "own" ? OWN : undefined} {...LOOK[v]} /></Stage>;
}
