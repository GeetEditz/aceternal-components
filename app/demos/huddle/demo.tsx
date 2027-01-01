"use client";

import { useEffect, useState } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Figma, Gemini, Mark } from "@/lib/agent-marks";
import { Huddle, type HuddleAgent } from "@/registry/huddle/huddle";

const BUSY = "0 30 30 20 21 22 22 12 12 13 12 21 21 21 22 32 32 22 12 12 12 11 11 11 23 32 32 22 21 21 21 11 11 02 022 021 011 011 022 022 012 011 012 013 001 001 002 003 004 002 001 002 003 003 001 002 001 001".split(" ").map((m) => [...m].map(Number));
const START = 54, END = 170;
/** The first one whose time has not come yet. */
const until = <T,>(t: number, list: [number, T][]) => (list.find(([at]) => t < at) ?? list[list.length - 1]!)[1];

/** The state of the work at second t. In your app this comes from your agents. */
function team(t: number): HuddleAgent[] {
  const hub = <Mark of="github" />, pg = <Mark of="postgres" fill="#4f7fb8" />;
  return [
    { id: "gpt", name: "GPT", icon: <Mark of="openai" />, color: "#1268e3", darkColor: "#3384f7", steps: 4, done: Math.min(4, 2 + (t - 50) / 25), ...until<Pick<HuddleAgent, "task" | "taskIcon">>(t, [[75, { task: "Writing the retries", taskIcon: hub }], [100, { task: "Running 12 tests", taskIcon: hub }], [999, { task: "Webhook handler" }]]), message: t < 100 ? { from: "Claude", text: "Cover all four events and retry twice." } : { from: "GPT", text: "All four events are in. 12 tests pass." } },
    { id: "gemini", name: "Gemini", icon: <Gemini />, color: "#775cdc", darkColor: "#ab99fb", steps: 3, done: Math.min(3, 1 + (t - 50) / 40), ...until<Pick<HuddleAgent, "task" | "taskIcon">>(t, [[87, { task: "Building invoice.tsx", taskIcon: hub }], [112, { task: "Matching the tax row", taskIcon: <Figma /> }], [130, { task: "Checking the preview", taskIcon: <Mark of="vercel" /> }], [999, { task: "Invoice page" }]]), message: t < 130 ? { from: "Claude", text: "One tax row at the bottom is enough." } : { from: "Gemini", text: "The page matches the design." } },
    { id: "deepseek", name: "DeepSeek", icon: <Mark of="deepseek" fill="#4d6bfe" />, color: "#e07a1b", darkColor: "#fda859", steps: 4, done: Math.max(0, Math.min(4, (t - 104) / 16.5)), waits: t < 104, ...until<Pick<HuddleAgent, "task" | "taskIcon">>(t, [[104, { task: "Waits for GPT" }], [120, { task: "Counting old invoices", taskIcon: pg }], [145, { task: "Creating 1,204 customers", taskIcon: <Mark of="stripe" fill="#635bff" /> }], [END, { task: "Moving the rows", taskIcon: pg }], [999, { task: "Customers and history" }]]), message: t < 104 ? { from: "Claude", text: "Hold on until the webhooks are in." } : t < END ? { from: "Claude", text: "The webhooks are in, you can start." } : { from: "DeepSeek", text: "1,204 customers moved, none lost." } },
  ];
}

function Billing({ dark, open, agent }: { dark?: boolean; open?: boolean; agent?: string }) {
  const [t, setT] = useState(START);
  // Four seconds for every second here, a rest at the end, and again.
  useEffect(() => { const i = setInterval(() => setT((x) => (x >= END + 28 ? START : x + 1)), 250); return () => clearInterval(i); }, []);
  const s = Math.min(t, END);
  return <Huddle dark={dark} defaultOpen={open} defaultAgent={agent} title={until(s, [[100, "Moving billing to Stripe"], [130, "Checking the webhooks"], [END, "Reviewing the invoice page"], [999, "Billing is on Stripe"]])} lead={{ name: "Claude", icon: <Mark of="claude" fill="#d97757" />, color: "#d97757" }} seconds={s} cost={`$${(0.19 + (s - START) * 0.003).toFixed(2)}`} activity={BUSY.slice(0, Math.floor(s / 3) + 1)} agents={team(s)} />;
}

const TWO: HuddleAgent[] = [
  { id: "a", name: "Claude", icon: <Mark of="claude" fill="#d97757" />, color: "#d4603a", steps: 5, done: 5, task: "Notes in six languages", message: { from: "Claude", text: "All six read well aloud." } },
  { id: "b", name: "Cursor", icon: <Mark of="cursor" />, color: "#0d9a6c", steps: 3, done: 1.6, task: "Updating the changelog", taskIcon: <Mark of="github" />, message: { from: "GPT", text: "Keep it under ten lines." } },
];

const VARIANTS = ["default", "open", "dark", "two"] as const;

export function HuddleDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "dark" ? "#0d0d0d" : "#f3f3f3"} dark={v === "dark"} width={460}>
      {/* Room for the card, so that nothing jumps when it opens. */}
      <div style={{ minHeight: v === "two" ? 220 : 322 }}>
        {v === "default" ? <Billing /> : null}
        {v === "open" ? <Billing open agent="gemini" /> : null}
        {v === "dark" ? <Billing dark open agent="gpt" /> : null}
        {v === "two" ? <Huddle defaultOpen defaultAgent="b" title="Getting the release out" lead={{ name: "GPT", icon: <Mark of="openai" />, color: "#5b5bd6" }} seconds={372} agents={TWO} /> : null}
      </div>
    </Stage>
  );
}
