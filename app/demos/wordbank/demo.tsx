"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { WordBank, type WordBankProps } from "@/registry/wordbank/wordbank";

const TASKS = [
  { q: "Der Hund schläft auf meinem Bett", words: ["bed", "my", "the", "cat", "on", "sleeps", "dog", "under"], a: ["the dog sleeps on my bed"] },
  { q: "Wir trinken morgens Kaffee", words: ["coffee", "evening", "we", "in", "drink", "the", "morning"], a: ["we drink coffee in the morning", "in the morning we drink coffee"] },
  { q: "Wo ist der Bahnhof?", words: ["station", "where", "the", "is", "when", "train"], a: ["where is the station", "where is the train station"] },
];
const PLANETS = [{ q: "The planets, starting at the sun", words: ["Mars", "Venus", "Jupiter", "Earth", "Mercury"], a: ["mercury venus earth mars jupiter"] }];
function Kept({ tasks, ...p }: { tasks: typeof TASKS } & Partial<WordBankProps>) {
  const [n, setN] = useState(0);
  const t = tasks[n % tasks.length]!;
  return <WordBank {...p} key={n} prompt={t.q} words={t.words} answer={t.a} onNext={() => setN(n + 1)} />;
}

const VARIANTS = ["default", "dark", "order", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","order":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#3d55ff" }, order: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#a8320c" } };

export function WordBankDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={560}><Kept key={v} tasks={v === "order" ? PLANETS : TASKS} {...LOOK[v]} /></Stage>;
}
