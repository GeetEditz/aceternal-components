"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { SlideConfirm } from "@/registry/slideconfirm/slideconfirm";

const wait = (bad: boolean) => new Promise<void>((ok, no) => setTimeout(() => (bad ? no(new Error("declined")) : ok()), 1200));

const VARIANTS = ["default", "dark", "fails", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","fails":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" }, fails: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } };

export function SlideConfirmDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={400}><SlideConfirm key={v} text="Slide to pay 48 €" failText="Card was declined" onConfirm={() => wait(v === "fails")} onReset={() => {}} {...LOOK[v]} /></Stage>;
}
