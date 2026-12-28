"use client";

/**
 * Bedtime: a night on a ring. Pull either end, or carry the whole night, and it says how long you sleep.
 *
 * The idea comes from the sleep schedule on the iPhone. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type Night = { /** Minutes since midnight. */ start: number; end: number };

export type BedtimeProps = {
  value: Night;
  onChange: (v: Night) => void;
  /** It moves in steps of this many minutes. */
  step?: number;
  /** The shortest night in minutes. */
  min?: number;
  /** Below this many minutes the ring takes the short colour. */
  goal?: number;
  words?: { start: string; end: string; enough: string; short: string };
  /** Colour of a night below the goal. */
  short?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.bdt{box-sizing:border-box;width:100%;color:var(--bdt-i);background:var(--bdt-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.bdt *{box-sizing:border-box}
.bdt p,.bdt ul,.bdt ol{margin:0;padding:0;list-style:none}
:where(.bdt) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.bdt :focus-visible{outline:3px solid var(--bdt-i);outline-offset:2px}
.bdt{text-align:center;container-type:inline-size}
.bdt-top{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:18px}.bdt-top span{display:flex;align-items:center;justify-content:center;gap:7px;font-weight:600}.bdt-top b{display:block;margin-top:2px;font-size:clamp(28px,10cqw,38px);line-height:1.1;letter-spacing:-.05em;font-weight:650;font-variant-numeric:tabular-nums}
.bdt svg{display:block}.bdt-r{width:100%;height:auto;touch-action:none;user-select:none;-webkit-user-select:none;overflow:visible}
.bdt-a{cursor:grab}.bdt-a:active,.bdt-h:active{cursor:grabbing}.bdt-a,.bdt-t{transition:stroke .3s}
.bdt-h{cursor:grab;outline:0!important}.bdt-h circle{transition:fill .3s,r .25s cubic-bezier(.3,1.7,.4,1)}.bdt-h:focus-visible .bdt-f{stroke:var(--bdt-i);stroke-width:3px}
.bdt-r text{fill:var(--bdt-i);font-size:15px;text-anchor:middle;font-variant-numeric:tabular-nums}.bdt-r .bdt-n{font-size:35px;font-weight:650;letter-spacing:-.05em}.bdt-r .bdt-q{font-weight:650}
@media (prefers-reduced-motion:reduce){.bdt,.bdt *{transition:none!important;animation:none!important}}
`;

const DAY = 1440, C = 170, R = 138;
const at = (r: number, m: number) => { const a = (m / DAY) * Math.PI * 2; return `${(C + r * Math.sin(a)).toFixed(2)} ${(C - r * Math.cos(a)).toFixed(2)}`; };
const wrap = (m: number) => ((m % DAY) + DAY) % DAY;
const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const Moon = ({ s = 20 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M20.500 14.500A9 9 0 0 1 9.500 3.500a9 9 0 1 0 11 11z" /></svg>;
const Bell = ({ s = 20 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2a6.500 6.500 0 0 0-6.500 6.500c0 5-2 6.500-2.500 8.500h18c-.5-2-2.500-3.500-2.500-8.500A6.500 6.500 0 0 0 12 2zM9 19a3 3 0 0 0 6 0z" /></svg>;

export function Bedtime({ value, onChange, step = 5, min = 60, goal = 480, words = { start: "Bedtime", end: "Wake up", enough: "Enough sleep", short: "Below your goal" }, ink = "#111113", paper = "#ffffff", accent = "#4b3bff", short = "#d9480f", className, style }: BedtimeProps) {
  const box = useRef<SVGSVGElement>(null);
  const hand = useRef<{ k: "start" | "end" | "both"; a: number; raw: number; len: number } | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const len = wrap(value.end - value.start), fine = len >= goal, tone = fine ? accent : short;
  const angle = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY); };
  const down = (e: PointerEvent, k: "start" | "end" | "both") => { if (e.button) return; e.stopPropagation(); box.current!.setPointerCapture(e.pointerId); hand.current = { k, a: angle(e), raw: k === "end" ? value.end : value.start, len }; setHeld(k); };
  const set = (k: string, m: number, l: number) => {
    const v = wrap(Math.round(m / step) * step), next = k === "both" ? { start: v, end: wrap(v + l) } : k === "start" ? { ...value, start: v } : { ...value, end: v }, long = wrap(next.end - next.start);
    // An end stops before it runs over the other one.
    if (long < min || long > DAY - min || (next.start === value.start && next.end === value.end)) return;
    if (k !== "both" && Math.abs(long - len) > DAY / 2) return;
    onChange(next);
  };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    const a = angle(e);
    let d = a - h.a;
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    h.a = a;
    h.raw += (d / (Math.PI * 2)) * DAY;
    set(h.k, h.raw, h.len);
  };
  const up = () => { hand.current = null; setHeld(null); };
  const keys = (e: KeyboardEvent, k: "start" | "end") => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 6, PageDown: -6 }[e.key]; if (!s) return; e.preventDefault(); if (e.shiftKey) set("both", value.start + s * step, len); else set(k, value[k] + s * step, len); };
  const arc = `M${at(R, value.start)}A${R} ${R} 0 ${len > DAY / 2 ? 1 : 0} 1 ${at(R, value.end)}`;
  const span = `${Math.floor(len / 60)} h${len % 60 ? ` ${len % 60} min` : ""}`;
  // The lines on the night travel with it.
  const lines = Array.from({ length: Math.max(0, Math.floor((len - 90) / 15) + 1) }, (_, i) => { const m = value.start + 45 + ((len - 90) % 15) / 2 + i * 15; return `M${at(R - 8, m)}L${at(R + 8, m)}`; }).join("");
  const handle = (k: "start" | "end") => { const [x, y] = at(R, value[k]).split(" ").map(Number) as [number, number]; return (
    <g className="bdt-h" role="slider" tabIndex={0} aria-label={words[k]} aria-valuemin={0} aria-valuemax={DAY - 1} aria-valuenow={value[k]} aria-valuetext={`${clock(value[k])}, ${span} of sleep`} transform={`translate(${x} ${y})`} onPointerDown={(e) => down(e, k)} onKeyDown={(e) => keys(e, k)}>
      <circle r="30" fill="transparent" /><circle className="bdt-f" r={held === k ? 24 : 21} fill={paper} /><g transform="translate(-10 -10)" style={{ color: ink }}>{k === "start" ? <Moon /> : <Bell />}</g>
    </g>
  ); };
  return (
    <div className={`bdt${className ? ` ${className}` : ""}`} style={{ "--bdt-i": ink, "--bdt-p": paper, "--bdt-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-bedtime" precedence="default">{CSS}</style>
      <div className="bdt-top"><div><span><Moon s={17} />{words.start}</span><b>{clock(value.start)}</b></div><div><span><Bell s={17} />{words.end}</span><b>{clock(value.end)}</b></div></div>
      <svg ref={box} className="bdt-r" viewBox="0 0 340 340" onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <circle cx={C} cy={C} r={R} fill="none" stroke="color-mix(in srgb,var(--bdt-i) 9%,var(--bdt-p))" strokeWidth="54" />
        <path d={Array.from({ length: 96 }, (_, i) => `M${at(i % 4 ? 101 : 97, i * 15)}L${at(105, i * 15)}`).join("")} stroke={ink} strokeOpacity=".3" strokeWidth="1.500" strokeLinecap="round" />
        {Array.from({ length: 12 }, (_, i) => { const [x, y] = at(80, i * 120).split(" ").map(Number) as [number, number]; return <text key={i} className={i % 3 ? undefined : "bdt-q"} x={x} y={y + 5.5}>{i * 2}</text>; })}
        <path className="bdt-a" d={arc} fill="none" stroke={tone} strokeWidth="50" strokeLinecap="round" onPointerDown={(e) => down(e, "both")} />
        <path d={lines} stroke="#fff" strokeOpacity=".5" strokeWidth="2.500" strokeLinecap="round" pointerEvents="none" />
        {handle("start")}{handle("end")}
        <text className="bdt-n" x={C} y={C + 7} style={{ fontSize: len % 60 ? 25 : 35 }}>{span}</text>
      </svg>
      <p role="status" style={{ margin: "14px 0 0", fontWeight: 600, color: `color-mix(in srgb,${tone} 78%,var(--bdt-i))` }}>{fine ? words.enough : words.short}</p>
    </div>
  );
}
