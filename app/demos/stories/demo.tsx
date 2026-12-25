"use client";

import { type ReactNode } from "react";
import { ART } from "@/lib/demo-covers";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Stories, type Story } from "@/registry/stories/stories";

const Tall = ({ bg, big, small, color = "#fff", children }: { bg: string; big: string; small?: string; color?: string; children?: ReactNode }) => (
  <div style={{ position: "relative", background: bg, color, overflow: "hidden" }}>{children}<div style={{ position: "absolute", left: 22, right: 22, bottom: 26 }}><b style={{ display: "block", fontSize: 44, lineHeight: 0.96, letterSpacing: "-.05em", fontWeight: 680 }}>{big}</b>{small ? <span style={{ display: "block", marginTop: 10, fontSize: 17 }}>{small}</span> : null}</div></div>
);
const Pic = ({ k, h = "68%" }: { k: string; h?: string }) => <div style={{ position: "absolute", inset: "0 0 auto", height: h, display: "grid" }}>{ART[k]}</div>;
const STORIES: Story[] = [
  { id: "ina", name: "Ina", avatar: ART.rooms, slides: [
    { id: "1", alt: "A sun over the sea. We are out by the water.", content: <Tall bg="#17324d" big="Out by the water" small="First swim of the year"><Pic k="coast" /></Tall> },
    { id: "2", alt: "Six degrees. Cold, and worth it.", content: <Tall bg="#c9d6ff" color="#111113" big="Six degrees." small="Cold, and worth it"><b style={{ position: "absolute", top: "20%", left: 14, fontSize: 210, letterSpacing: "-.09em", lineHeight: 1, color: "#1f3bff" }}>6°</b></Tall>, seconds: 3 },
    { id: "3", alt: "Soup afterwards.", content: <Tall bg="#e8431a" big="Soup after" small="Then home, slowly"><Pic k="sun" /></Tall> },
  ] },
  { id: "otto", name: "Otto", avatar: ART.paper, slides: [
    { id: "1", alt: "New posters, cut from paper.", content: <Tall bg="#17171a" big="New posters, all cut by hand"><Pic k="paper" h="62%" /></Tall> },
    { id: "2", alt: "Open on Saturday from ten.", content: <Tall bg="#f6b73c" color="#111113" big="Open Saturday, from ten" small="Bring a friend"><Pic k="steps" h="56%" /></Tall> },
  ] },
  { id: "marlo", name: "Marlo", avatar: ART.wave, slides: [
    { id: "1", alt: "Green Radio is out now.", content: <Tall bg="#0b4d35" big="Green Radio is out" small="Nine songs, one afternoon"><Pic k="wave" /></Tall> },
    { id: "2", alt: "On tour in May.", content: <Tall bg="#6b4fd8" big="On the road in May" small="Tartu, Riga, Oslo"><Pic k="night" /></Tall> },
  ] },
];


const VARIANTS = ["default", "dark", "second", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","second":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, second: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function StoriesDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={348}><Stories key={v} stories={STORIES} start={v === "second" ? 1 : 0} {...LOOK[v]} /></Stage>;
}
