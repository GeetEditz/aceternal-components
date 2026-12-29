"use client";

import { useEffect, useRef, useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Compass, type CompassProps, type CompassTool } from "@/registry/compass/compass";

const cut = { fill: "none", stroke: "var(--cut)", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ICONS = `
.ci{fill:currentColor}.ci *{transform-box:view-box}.ci .m{transition:transform .5s cubic-bezier(.3,1.500,.4,1),opacity .25s}
[data-on] .ci-tram .m{animation:ci-ride .7s cubic-bezier(.2,.9,.3,1) both}@keyframes ci-ride{from{transform:translateX(-7px)}}
.ci-peak .m,.ci-pyra .m{transform:translateY(7px);opacity:0}[data-on] .ci-peak .m,[data-on] .ci-pyra .m{transform:none;opacity:1}
[data-on] .ci-torii .m{animation:ci-drop .5s cubic-bezier(.3,1.700,.5,1) both}@keyframes ci-drop{from{transform:translateY(-6px)}}
.ci-palm .m{transform-origin:12.500px 9px}[data-on] .ci-palm .m{animation:ci-sway 1s ease-in-out both}@keyframes ci-sway{25%{transform:rotate(-13deg)}60%{transform:rotate(9deg)}85%{transform:rotate(-4deg)}}
.ci-tower .m{opacity:0;transform:scale(.4);transform-origin:12px 3px}[data-on] .ci-tower .m{opacity:1;transform:none}
.ci-geyser .m{transform-origin:12px 17px;transform:scaleY(.45)}[data-on] .ci-geyser .m{transform:none}
.ci-city .m{opacity:0}[data-on] .ci-city .m{opacity:1}[data-on] .ci-city .m+.m{transition-delay:.12s}[data-on] .ci-city .m+.m+.m{transition-delay:.24s}
`;
const I = ({ k }: { k: string }) => (
  <svg viewBox="0 0 24 24" className={`ci ci-${k}`} overflow="visible" aria-hidden>
    {k === "tram" && <g className="m"><path d="M8.500 2.500h7M12 2.500V6" {...line} strokeWidth="2" /><rect x="3.500" y="5" width="17" height="13.500" rx="3.500" /><path d="M7 9v3.500h4V9zM13 9v3.500h4V9z" fill="var(--cut)" /><path d="M7.200 15.600h.01M16.800 15.600h.01" {...cut} strokeWidth="2" /><path d="M7 21l1.500-2.500M17 21l-1.500-2.500" {...line} strokeWidth="2.200" /></g>}
    {k === "peak" && <><circle className="m" cx="18" cy="5.500" r="3" /><path d="M1.500 20.500L9.200 5.800a1.100 1.100 0 0 1 2 0l3.600 6.700 1.700-2.800a1 1 0 0 1 1.700 0l5 10.800z" /><path d="M7 12l2 1.500 1.700-1.500 2 1.400" {...cut} strokeWidth="1.600" /></>}
    {k === "torii" && <><path d="M7 7v14M17 7v14" {...line} strokeWidth="2.800" /><path d="M4.500 11.800h15" {...line} strokeWidth="2.400" /><path className="m" d="M1.500 3.200c6 1.800 15 1.800 21 0l-1 4.300h-19z" /></>}
    {k === "pyra" && <><circle className="m" cx="19" cy="6" r="2.800" /><path d="M1 20.500L9.800 6.300 18.600 20.500z" /><path d="M15.700 12.300l2-2.800L23.500 20.500h-3z" /><path d="M9.800 6.500l2.500 14" {...cut} strokeWidth="1.500" /></>}
    {k === "palm" && <><path d="M12.500 9.500c1 4 .8 7.500-.7 11" {...line} strokeWidth="2.600" /><path d="M5 21.500h14" {...line} strokeWidth="2.400" /><g className="m"><path d="M12.500 9C10 5.500 6 5.300 2.800 8.800 6.500 7.800 9.500 8 12.500 9zM12.500 9c2.500-3.500 6.500-3.700 9.700-.2C18.500 7.800 15.500 8 12.500 9zM12.500 9c-3.700-.1-6.300 2-6.700 6C8 12.500 10 10.700 12.500 9zM12.500 9c3.700-.1 6.300 2 6.700 6C17 12.500 15 10.700 12.500 9zM12.500 9c.7-3.500-.5-5.700-3.200-7C10.300 4.500 11.300 6.500 12.500 9z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" /></g></>}
    {k === "tower" && <><path d="M12 2.500c.4 7.500 2.200 13 6.500 18.500h-4.200a2.300 2.300 0 0 0-4.600 0H5.500C9.800 15.500 11.600 10 12 2.500z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" /><path d="M9.300 11.200h5.400M7.500 15.600h9" {...cut} strokeWidth="1.600" /><path className="m" d="M6.500 3l-2-1M17.500 3l2-1M6.500 6.500l-2 .7M17.500 6.500l2 .7" {...line} strokeWidth="1.800" /></>}
    {k === "geyser" && <><path d="M2 21c3.500 0 5-4 6.500-4h7c1.500 0 3 4 6.500 4z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" /><g className="m"><path d="M12 16V5M8.700 15C8.700 10 7.800 8 5 7M15.300 15c0-5 .9-7 3.700-8" {...line} /><circle cx="12" cy="2.500" r="1.500" /></g></>}
    {k === "city" && <><path d="M2.500 21V10.500h5V21zM8.700 21V6.500L11 5V1.800h2V5l2.300 1.500V21zM16.500 21V9h5v12z" stroke="currentColor" strokeWidth=".8" strokeLinejoin="round" /><path className="m" d="M12 9.500h.01M12 13h.01" {...cut} strokeWidth="2.200" /><path className="m" d="M5 14h.01M19 16h.01" {...cut} strokeWidth="2.200" /><path className="m" d="M12 16.500h.01M19 12.500h.01M5 17.500h.01" {...cut} strokeWidth="2.200" /></>}
  </svg>
);
const go = (id: string, label: string, hotkey: string, color: string, icon: string, value: string, note: string, fly: [string, string], stay: string, eat: [string, string]): CompassTool => ({
  id, label, hotkey, color, icon: <I k={icon} />, value, note,
  actions: [{ id: "fly", label: "Fly", value: fly[0], note: fly[1] }, { id: "stay", label: "Stay", value: stay, note: "a night" }, { id: "eat", label: "Eat", value: eat[0], note: eat[1] }],
});
const TOOLS: CompassTool[] = [
  go("lisbon", "Lisbon", "L", "#c2410c", "tram", "24°", "sunny all week", ["2h 50", "from 89 €"], "74 €", ["Tarts", "still warm"]),
  go("oslo", "Oslo", "O", "#1f4fd8", "peak", "9°", "clear and cold", ["1h 45", "from 64 €"], "118 €", ["Fish", "by the harbour"]),
  go("tokyo", "Tokyo", "T", "#c8193c", "torii", "18°", "cherry blossom", ["13h", "from 640 €"], "92 €", ["Ramen", "under the tracks"]),
  go("cairo", "Cairo", "C", "#94570a", "pyra", "31°", "dry and bright", ["4h 10", "from 210 €"], "48 €", ["Falafel", "for breakfast"]),
  go("bali", "Bali", "B", "#0a7552", "palm", "29°", "warm sea", ["16h", "from 720 €"], "39 €", ["Satay", "on the beach"]),
  go("paris", "Paris", "P", "#6d3bd1", "tower", "16°", "light rain", ["1h 20", "from 58 €"], "126 €", ["Crêpes", "from a window"]),
  go("iceland", "Iceland", "I", "#0b6f85", "geyser", "4°", "northern lights", ["3h 30", "from 145 €"], "134 €", ["Soup", "in a bread bowl"]),
  go("newyork", "New York", "N", "#3b4252", "city", "12°", "windy, blue sky", ["8h 20", "from 390 €"], "188 €", ["Bagels", "on the corner"]),
];

const PLAIN = TOOLS.slice(0, 5).map((t) => ({ ...t, color: undefined, actions: undefined }));
/** Opens and turns by itself until somebody points at it. */
function useShow(plain: boolean) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const keys = plain ? ["Enter", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "Enter", ""] : ["Enter", "ArrowRight", "ArrowDown", "ArrowDown", "ArrowRight", "ArrowRight", "ArrowDown", "ArrowRight", "ArrowRight", "ArrowDown", "Enter", ""];
    let i = 0;
    const t = setInterval(() => {
      const key = keys[i++ % keys.length];
      if (key) box.current?.querySelector("button")?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    }, 1100);
    const stop = (e: Event) => { if (e.isTrusted) { clearInterval(t); off(); } };
    const on = ["pointermove", "pointerdown", "keydown"];
    const off = () => on.forEach((n) => removeEventListener(n, stop, true));
    on.forEach((n) => addEventListener(n, stop, true));
    return () => { clearInterval(t); off(); };
  }, [plain]);
  return box;
}
function Kept(p: Partial<CompassProps>) { const [v, setV] = useState("lisbon"), box = useShow(p.tools === PLAIN); return <div ref={box} style={{ minHeight: 440, display: "grid", placeItems: "center" }}><style>{ICONS}</style><Compass tools={TOOLS} {...p} value={v} onPick={(id) => setV(id)} label="Places" /></div>; }

const VARIANTS = ["default", "dark", "plain", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","plain":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, plain: { accent: "#1f4fd8" }, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function CompassDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={620}><Kept key={v} tools={v === "plain" ? PLAIN : TOOLS} {...LOOK[v]} /></Stage>;
}
