"use client";

import { useEffect, useState, type CSSProperties } from "react";

import { Stage } from "@/lib/demo-stage";
import { tune } from "@/lib/demo-tune";
import { useVariant } from "@/lib/use-variant";
import { TimedNotes, type TimedNote, type TimedNotesProps } from "@/registry/timednotes/timednotes";

const LOOK: Record<string, Partial<TimedNotesProps>> = {
  default: {},
  dark: { style: { "--tmn-g": "#121214", "--tmn-n": "#f4f4f5" } as CSSProperties },
  read: { accent: "#2453ff" },
  warm: { accent: "#0b8f55", style: { "--tmn-g": "#f4ecdc", "--tmn-n": "#23160f" } as CSSProperties },
};
const NOTES: TimedNote[] = [
  { id: "1", at: 3.5, name: "Mina", text: "This opening. Leave it alone.", color: "#1e6bff" }, { id: "2", at: 10.6, name: "Theo", text: "Bass a touch lower?", color: "#0c9a63" }, { id: "3", at: 15.4, name: "Ada", text: "Here it takes off!", color: "#8b3dff" }, { id: "4", at: 21.2, name: "Jun", text: "Love the quiet bit", color: "#e0358b" }, { id: "5", at: 26.4, name: "Theo", text: "Louder, much louder", color: "#0c9a63" },
];
function Track({ kind }: { kind: (typeof VARIANTS)[number] }) {
  const [src, setSrc] = useState("");
  const [notes, setNotes] = useState(NOTES);
  useEffect(() => { const t = setTimeout(() => setSrc(tune().url), 50); return () => clearTimeout(t); }, []);
  if (!src) return <div style={{ height: 392 }} />;
  return <TimedNotes {...LOOK[kind]} src={src} start={11.4} title="Slow Tram Home" subtitle="Third mix" notes={notes} onAdd={kind === "read" ? undefined : (text, at) => setNotes((n) => [...n, { id: `n${n.length}`, at, name: "You", text, color: "#ff4a1c" }])} />;
}

const VARIANTS = ["default", "dark", "read", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", read: "#ffffff", warm: "#f4ecdc" };

export function TimedNotesDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={920}><Track key={v} kind={v} /></Stage>;
}
