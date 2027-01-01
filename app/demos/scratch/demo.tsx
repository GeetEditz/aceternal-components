"use client";

import { useState, type ReactNode } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Scratch, type ScratchProps } from "@/registry/scratch/scratch";

const VARIANTS = ["default", "gold", "code", "coin"] as const;
const PAGE = { default: "#ff4f2e", gold: "#123c33", code: "#eef0f3", coin: "#3f6bff" };
const Under = ({ bg, ink = "#fff", big, small, h = 150 }: { bg: string; ink?: string; big: string; small: string; h?: number }) => (
  <div style={{ height: h, borderRadius: "inherit", background: bg, color: ink, display: "grid", placeContent: "center", justifyItems: "center", gap: 6, textAlign: "center" }}>
    <b style={{ fontSize: h > 100 ? 42 : 27, lineHeight: 1, fontWeight: 680, letterSpacing: "-.05em" }}>{big}</b>
    <span style={{ fontSize: h > 100 ? 15 : 13, fontWeight: 540 }}>{small}</span>
  </div>
);

/** A card with a field of foil on it, and another one when it is used up. */
function Card({ title, foot, children, ...foil }: { title: ReactNode; foot: string } & ScratchProps) {
  const [n, setN] = useState(0), [won, setWon] = useState(false);
  return (
    <div style={{ display: "grid", justifyItems: "center" }}>
      <div style={{ width: "100%", boxSizing: "border-box", padding: 20, borderRadius: 30, background: "#fffaf0", color: "#1a1512", boxShadow: "0 1px 1px #0002, 0 24px 40px -18px #0006" }}>
        <p style={{ margin: "4px 6px 48px", fontSize: 36, lineHeight: 0.98, fontWeight: 640, letterSpacing: "-.055em" }}>{title}</p>
        <Scratch key={n} {...foil} style={{ borderRadius: 16 }} onReveal={() => setWon(true)}>{children}</Scratch>
        <p style={{ margin: "16px 6px 2px", fontSize: 14, opacity: 0.66 }}>{foot}</p>
      </div>
      <button type="button" className="again" style={{ marginTop: 22, height: 44, padding: "0 20px", border: 0, borderRadius: 22, background: "#1a1512", color: "#fff", font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer", visibility: won ? "visible" : "hidden" }} onClick={() => { setN(n + 1); setWon(false); }}>Another card</button>
    </div>
  );
}

export function ScratchDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={PAGE[v]} width={380}>
      {v === "default" ? <Card title={<>Your tenth loaf<br />is on us.</>} foot="Until Sunday, while it is warm"><Under bg="#1f7a4d" big="Sourdough" small="Say “day ten” at the counter" /></Card> : null}
      {v === "gold" ? <Card foil={["#b98a2c", "#dcb353", "#f7e2a0"]} foilInk="#7a5510" title={<>One in five<br />sits up front.</>} foot="Show it at the box office"><Under bg="#e0365b" big="Row one" small="Seat 12, on the aisle" /></Card> : null}
      {v === "code" ? <Card hint="Scratch for the code" coin={30} title={<>A gift from<br />Ines.</>} foot="Good for one year"><Under h={76} bg="#17171a" big="PEAR 4471" small="Type it in when you pay" /></Card> : null}
      {v === "coin" ? <Card hint="Rub here" coin={78} enough={0.35} title={<>Heads or<br />tails?</>} foot="Loser does the dishes"><Under bg="#ffcf3f" ink="#1a1512" big="Tails" small="Said so" /></Card> : null}
    </Stage>
  );
}
