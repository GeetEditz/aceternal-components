"use client";

import { type ReactNode } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { PageTurn } from "@/registry/pageturn/pageturn";

const Pg = ({ bg, ink = "#111113", h, t, n, children }: { bg: string; ink?: string; h?: string; t?: string; n?: number; children?: ReactNode }) => (
  <div style={{ position: "absolute", inset: 0, background: bg, color: ink, containerType: "inline-size" }}>
    {children}
    <div style={{ position: "absolute", inset: "9cqw 10cqw", display: "flex", flexDirection: "column", justifyContent: "space-between" }}><div>{h ? <b style={{ display: "block", fontSize: "13cqw", lineHeight: 0.98, letterSpacing: "-.05em", fontWeight: 700 }}>{h}</b> : null}{t ? <p style={{ marginTop: "5cqw", fontSize: "max(15px, 4.8cqw)", lineHeight: 1.42 }}>{t}</p> : null}</div>{n ? <span style={{ fontSize: 15, fontWeight: 600, textAlign: n % 2 ? "right" : "left" }}>{n}</span> : null}</div>
  </div>
);
const Pic = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>{children}</svg>;
const boat = (x: number, y: number, s = 1) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-18 0h36l-6 9h-24z" fill="#e5273a" /><path d="M0-34V-3" stroke="#111113" strokeWidth="1.600" /><path d="M2-33L18-5H2z" fill="#fff" /><path d="M-2-28v23h-12z" fill="#ffd21f" /></g>;
const PAGES: ReactNode[] = [
  <Pg key="0" bg="#ffd21f" h="The boat that stayed out late"><Pic><path d="M0 96q12-6 25 0t25 0 25 0 25 0v44H0z" fill="#1766e0" />{boat(50, 94, 1.3)}<path d="M0 108q12-6 25 0t25 0 25 0 25 0v32H0z" fill="#0f49ad" /></Pic></Pg>,
  <Pg key="1" bg="#fff" n={1} h="Every night" t="The other boats were home by six. They tied their ropes, closed their little windows and slept." />,
  <Pg key="2" bg="#8fd3f2" n={2}><Pic><path d="M0 84h100v56H0z" fill="#1766e0" /><path d="M0 84h100v5H0z" fill="#c2570c" />{[16, 42, 68].map((x) => <g key={x}>{boat(x + 6, 78, 0.55)}</g>)}<circle cx="78" cy="42" r="12" fill="#ff7a45" /></Pic></Pg>,
  <Pg key="3" bg="#fff" n={3} h="Not this one" t="It wanted to know where the sun goes. So it followed the orange line on the water, further and further." />,
  <Pg key="4" bg="#ff7a45" n={4}><Pic><circle cx="50" cy="76" r="34" fill="#ffd21f" /><path d="M0 76h100v64H0z" fill="#7a1f4d" /><path d="M34 84h32M28 94h44M38 104h24M44 114h12" stroke="#ffd21f" strokeWidth="4" strokeLinecap="round" />{boat(24, 74, 0.7)}</Pic></Pg>,
  <Pg key="5" bg="#fff" n={5} h="Then it was dark" t="No line, no sun, no harbour. Only the sound of water, and one very small light, a long way up." />,
  <Pg key="6" bg="#16144a" n={6} ink="#fff"><Pic>{Array.from({ length: 22 }, (_, i) => i).map((i) => <circle key={i} cx={(i * 37) % 100} cy={6 + ((i * 23) % 72)} r={0.7 + (i % 3) * 0.4} fill="#fff" />)}<path d="M0 100q12-5 25 0t25 0 25 0 25 0v40H0z" fill="#0c0b2e" />{boat(62, 99, 0.7)}</Pic></Pg>,
  <Pg key="7" bg="#16144a" ink="#fff" n={7} h="The stars knew" t="Left at the bright one, they said. Straight on until you smell bread." />,
  <Pg key="8" bg="#0b7a50" ink="#fff" n={8} h="Home by six" t="In the morning, that is. And the next night, two boats stayed out." />,
  <Pg key="9" bg="#ffd21f" n={9} h="The end" />,
];


const VARIANTS = ["default", "dark", "one", "warm"] as const;
const PAGE = {"default":"#c5d8ea","dark":"#121214","one":"#c5d8ea","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#26262b" }, one: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function PageTurnDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={820}><div style={{ maxWidth: v === "one" ? 400 : undefined, margin: "0 auto" }}><PageTurn key={v} pages={PAGES} label="The boat that stayed out late" {...LOOK[v]} /></div></Stage>;
}
