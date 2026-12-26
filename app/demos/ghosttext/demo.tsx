"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { GhostText, type GhostTextProps } from "@/registry/ghosttext/ghosttext";

const PHRASES = ["Hello Mina, thank you for your message. I had a look at the drawings and I like the second one best.", "Could we meet on Thursday at ten? I can come to the workshop.", "Could you send me the measurements before Friday?", "Thank you for your help, it made a big difference.", "I will be a little late today, please start without me.", "Let me know if that works for you.", "The kitchen window should be wider, about two metres.", "Best wishes, Ana", "Can you call me when you have a minute?", "Please find the invoice attached.", "We are looking forward to seeing you."];
const goOn = (text: string) => {
  const last = /[^.!?\n]*$/.exec(text)![0].trimStart();
  if (last.length < 2) return text.endsWith(". ") && text.includes("second one") && !text.includes("Thursday") ? PHRASES[1]! : null;
  const all = text.trimStart(), whole = PHRASES.find((p) => p.toLowerCase().startsWith(all.toLowerCase()) && p.length > all.length), hit = whole ? [whole, all] : [PHRASES.find((p) => p.toLowerCase().startsWith(last.toLowerCase()) && p.length > last.length), last];
  return hit[0] ? hit[0].slice(hit[1]!.length) : null;
};
function Kept(p: Partial<GhostTextProps>) {
  const [text, setText] = useState("Hello Mina, thank");
  return <GhostText {...p} value={text} onChange={setText} suggest={goOn} />;
}

const VARIANTS = ["default", "dark", "short", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","short":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#8ea2ff" }, short: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function GhostTextDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={620}><Kept key={v} rows={v === "short" ? 2 : 5} {...LOOK[v]} /></Stage>;
}
