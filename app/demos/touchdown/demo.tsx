"use client";

import { useState } from "react";
import { Inter } from "next/font/google";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Touchdown, type TouchdownFlight, type TouchdownPhase } from "@/registry/touchdown/touchdown";

const inter = Inter({ subsets: ["latin"] });

const KESTREL: TouchdownFlight = { code: "KS 1", airline: "Kestrel Air", from: { code: "IST", city: "Istanbul", time: "8:20 AM" }, to: { code: "JFK", city: "New York", time: "11:25 AM" }, minutes: 665, terminal: "1", gate: "7", belt: "34" };
const NORVIK: TouchdownFlight = { code: "NV 27", airline: "Norvik", from: { code: "OSL", city: "Oslo", time: "9:05 AM" }, to: { code: "HND", city: "Tokyo", time: "6:40 AM" }, minutes: 815, terminal: "3", gate: "42", belt: "8" };
const MIRA: TouchdownFlight = { code: "MR 410", airline: "Mira", from: { code: "LIS", city: "Lisbon", time: "7:10 AM" }, to: { code: "BER", city: "Berlin", time: "11:45 AM" }, minutes: 215, terminal: "2", gate: "18", belt: "5", status: "5 min early" };
const STAR = "M12 3l2.600 6.400L21 12l-6.400 2.600L12 21l-2.600-6.400L3 12l6.400-2.600z";
const SUN = "M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12z";

const STEPS: [TouchdownPhase, string][] = [["departs", "Departs"], ["air", "In the air"], ["landed", "Landed"], ["bags", "Bags"], ["arrived", "Arrived"]];

function Steps() {
  const [phase, setPhase] = useState<TouchdownPhase>("departs");
  const [way, setWay] = useState(0.5);
  const pill = (on: boolean) => ({ height: 36, padding: "0 14px", border: 0, borderRadius: 18, font: "inherit", fontSize: 14, fontWeight: 500, cursor: "pointer", background: on ? "#fff" : "#ffffff1f", color: on ? "#111" : "#fff" });
  return (
    <>
      <Touchdown flight={KESTREL} phase={phase} progress={way} />
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, marginTop: 24 }}>
        {STEPS.map(([id, label]) => <button key={id} type="button" aria-pressed={phase === id} onClick={() => setPhase(id)} style={pill(phase === id)}>{label}</button>)}
      </div>
      <input type="range" aria-label="How far along" min={0} max={1} step={0.01} value={way} onChange={(e) => setWay(Number(e.target.value))} style={{ display: "block", width: 240, maxWidth: "100%", margin: "20px auto 0", accentColor: "#2f7bff", visibility: phase === "air" ? "visible" : "hidden" }} />
    </>
  );
}

const VARIANTS = ["default", "steps", "light", "colour"] as const;

export function TouchdownDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const light = v === "light" || v === "colour";
  return (
      <Stage bg={light ? "#f2f2f3" : "#0d0d0d"} dark={!light} width={460}>
        <div className={inter.className}>
          {v === "default" ? <Touchdown flight={KESTREL} play loop /> : null}
          {v === "steps" ? <Steps /> : null}
          {v === "light" ? <Touchdown flight={NORVIK} play loop light color="#0b5bd3" trail="#0b5bd3" mark={STAR} /> : null}
          {v === "colour" ? <Touchdown flight={MIRA} phase="air" progress={0.62} light color="#e2571c" trail="#e2571c" mark={SUN} /> : null}
        </div>
      </Stage>
  );
}
