"use client";

import { useEffect, useRef, useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Swell, type SwellProps } from "@/registry/swell/swell";

const LIGHTS = [["Candle", "#ffb35c"], ["Soft white", "#ffe7c2"], ["Daylight", "#dff0ff"], ["Rose", "#ff9fb0"]] as const;

/** Opens and closes by itself until somebody points at it. */
function Lamp({ kind, ...look }: Partial<SwellProps> & { kind: (typeof VARIANTS)[number] }) {
  const [on, setOn] = useState(false);
  const [n, setN] = useState(kind === "dark" ? 0 : kind === "warm" ? 3 : 1);
  const done = useRef(false);
  const plain = kind === "plain";
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const steps = [() => setOn(true), () => setN((k) => (k + 1) % 4), () => setOn(false)];
    const t = setInterval(() => { if (!done.current) steps[i++ % steps.length]!(); }, 1700);
    const stop = (e: Event) => { if (e.isTrusted) { done.current = true; clearInterval(t); } };
    const all = ["pointermove", "pointerdown", "keydown"];
    all.forEach((k) => addEventListener(k, stop, true));
    return () => { clearInterval(t); all.forEach((k) => removeEventListener(k, stop, true)); };
  }, []);
  const name = plain ? "Guest Wi-Fi" : kind === "dark" ? "Night light" : "Desk lamp";
  return (
    <Swell label={name} {...look} open={on} onOpenChange={setOn} light={plain ? undefined : LIGHTS[n]![1]} style={{ margin: "0 auto" }} bar={<><span>{name}</span><span style={{ opacity: 0.8 }}>{plain ? "Show" : "Off"}</span></>}>
      <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 600, letterSpacing: "-.015em" }}>{name}</div>
          <div style={{ fontSize: 38, lineHeight: 1.05, fontWeight: 750, letterSpacing: "-.05em", marginTop: 4 }}>{plain ? "Harbour House" : LIGHTS[n]![0]}</div>
        </div>
        {plain ? <div><div>Password</div><div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-.02em" }}>salt-lantern-42</div></div> : (
          <div style={{ display: "flex", gap: 8, marginLeft: -4 }}>
            {LIGHTS.map(([t, c], i) => <button key={t} type="button" aria-label={t} aria-pressed={i === n} onClick={() => setN(i)} style={{ width: 48, height: 48, padding: 0, borderRadius: 24, border: 0, cursor: "pointer", background: `radial-gradient(circle at 34% 30%,#fff,${c} 62%)`, boxShadow: i === n ? "0 0 0 2.5px #1b1e21" : "0 0 0 1px rgb(0 0 0/.16)", transition: "box-shadow .2s" }} />)}
          </div>
        )}
      </div>
    </Swell>
  );
}

const VARIANTS = ["default", "dark", "plain", "warm"] as const;
const PAGE = {"default":"radial-gradient(58% 62% at 40% 66%,#e2e3e5,#80888f) #80888f","dark":"radial-gradient(58% 62% at 40% 66%,#2f2a38,#121117) #121117","plain":"radial-gradient(58% 62% at 40% 66%,#a9ccff,#2f63e0) #2f63e0","warm":"radial-gradient(58% 62% at 40% 66%,#f6e2d0,#b5806a) #b5806a"};
const LOOK = { default: {}, dark: { light: "#ffb35c", glass: "#b9b3c4", barInk: "#f3ede4" }, plain: {}, warm: { light: "#ff9fb0", glass: "#fff1e2" } };

export function SwellDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={420}><Lamp key={v} kind={v} {...LOOK[v]} /></Stage>;
}
