"use client";

/**
 * StateMap: one worker as a map of states. The line it takes lights up, and every line counts how often it was taken.
 *
 * The idea comes from Agent State Machine by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type MapState = { id: string; label: string; color: string; col: number; row: number };
export type StateMapProps = {
  states: MapState[];
  /** Every way from one state to another. */
  ways: [string, string][];
  /** The states it went through, in order. */
  run: string[];
  /** Seconds in each state. */
  pace?: number;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.stm{box-sizing:border-box;width:100%;color:var(--stm-i);background:var(--stm-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.stm *{box-sizing:border-box}
.stm p,.stm ul,.stm ol{margin:0;padding:0;list-style:none}
:where(.stm) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.stm :focus-visible{outline:3px solid var(--stm-i);outline-offset:2px}
.stm-map{position:relative}.stm-map svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.stm-map>div{position:absolute;display:flex;align-items:center;justify-content:center;gap:9px;text-align:center;padding:4px 8px;border-radius:18px;font-weight:650;line-height:1.12;background:color-mix(in srgb,var(--stm-i) 6%,var(--stm-p));transition:background .3s,color .3s,transform .5s cubic-bezier(.3,1.8,.4,1),opacity .3s}
.stm-map>div>i{flex:none;width:12px;height:12px;border-radius:50%;transition:background .3s}
.stm-map>div[data-new]{opacity:.55}.stm-map>div[data-on]{color:#fff;transform:scale(1.07)}
.stm path{fill:none;stroke-width:2.5;stroke-linecap:round;transition:stroke .3s}
.stm path[data-hot]{stroke-width:4.5;animation:stm-in .5s cubic-bezier(.4,0,.1,1) both}@keyframes stm-in{from{stroke-dashoffset:1}}
.stm text{font-size:15px;font-weight:650;text-anchor:middle;font-variant-numeric:tabular-nums}
@media (max-width:560px){.stm-map>div{font-size:15px;border-radius:15px;padding:4px 1px}.stm-map>div>i{display:none}}
@media (prefers-reduced-motion:reduce){.stm,.stm *{transition:none!important;animation:none!important}}
`;

/** Counts steps while the thing is on screen. With reduced motion it is at the end at once. */
function usePlay(ref: RefObject<HTMLElement | null>, steps: number, seconds: number) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step >= steps) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t: ReturnType<typeof setTimeout>;
    const eye = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (e!.isIntersecting) t = setTimeout(() => setStep((s) => (calm ? steps : s + 1)), calm ? 0 : seconds * 1000);
    });
    eye.observe(ref.current!);
    return () => {
      eye.disconnect();
      clearTimeout(t);
    };
  }, [ref, step, steps, seconds]);
  return Math.min(step, steps);
}

/** How wide the thing is now, in pixels. */
function useWidth(ref: RefObject<HTMLElement | null>, first = 860) {
  const [w, setW] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return w;
}

export function StateMap({ states, ways, run, pace = 1, label = "States", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: StateMapProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const n = usePlay(root, run.length - 1, pace);
  const cols = Math.max(...states.map((s) => s.col)) + 1;
  const rows = Math.max(...states.map((s) => s.row)) + 1;
  const small = w < 560;
  const cell = w / cols;
  const cw = Math.min(200, cell - (small ? 24 : 74));
  const ch = small ? 58 : 66;
  const TOP = 52;
  const gapY = 58;
  const H = TOP + rows * ch + (rows - 1) * gapY;
  const mid = (id: string) => {
    const s = states.find((q) => q.id === id)!;
    return { x: (s.col + 0.5) * cell, y: TOP + s.row * (ch + gapY) + ch / 2, s };
  };
  const path = (a: string, b: string) => {
    const [p, q] = [mid(a), mid(b)];
    const two = ways.some(([x, y]) => x === b && y === a);
    const [dc, dr] = [q.s.col - p.s.col, q.s.row - p.s.row];
    if (!dc) {
      const o = two ? (dr > 0 ? 16 : -16) : 0;
      const g = Math.sign(dr);
      const [y0, y1] = [p.y + (g * ch) / 2, q.y - (g * (ch + 8)) / 2];
      return { d: `M${p.x + o} ${y0}V${y1}`, x: p.x + o, y: (y0 + y1) / 2, tip: `M${p.x + o - 5} ${y1 - g * 6}l5 ${g * 6}l5 ${-g * 6}` };
    }
    const g = Math.sign(dc);
    if (!dr && Math.abs(dc) > 1) {
      const [x0, x1, y] = [p.x + g * 12, q.x - g * 12, p.y - ch / 2];
      return { d: `M${x0} ${y}C${x0} ${y - 50} ${x1} ${y - 50} ${x1} ${y - 4}`, x: (x0 + x1) / 2, y: y - 37, tip: `M${x1 - 6} ${y - 11}l6 6l6 -6` };
    }
    const o = two && !dr ? g * 11 : 0;
    const [x0, x1] = [p.x + (g * cw) / 2, q.x - (g * (cw + 8)) / 2];
    const m = (x0 + x1) / 2;
    return { d: `M${x0} ${p.y + o}C${m} ${p.y + o} ${m} ${q.y + o} ${x1} ${q.y + o}`, x: m, y: (p.y + q.y) / 2 + o, tip: `M${x1 - g * 6} ${q.y + o - 5}l${g * 6} 5l${-g * 6} 5` };
  };
  const taken = (a: string, b: string) => run.slice(0, n).filter((s, i) => s === a && run[i + 1] === b).length;
  const here = run[n]!;
  const seen = new Set(run.slice(0, n + 1));
  return (
    <section ref={root} role="img" aria-label={`${label}. ${run.map((r) => mid(r).s.label).join(", then ")}`} className={`stm${className ? ` ${className}` : ""}`} style={{ "--stm-i": ink, "--stm-p": paper, "--stm-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-statemap" precedence="default">{CSS}</style>
      <div className="stm-map" style={{ height: H }}>
        <svg>
          {ways.map(([a, b]) => {
            const p = path(a, b);
            const c = taken(a, b);
            const hot = n > 0 && run[n - 1] === a && here === b;
            const tone = `color-mix(in srgb, ${ink} ${c ? 75 : 24}%, ${paper})`;
            return (
              <g key={a + b}>
                <path d={p.d} stroke={tone} /><path d={p.tip} stroke={hot ? mid(b).s.color : tone} strokeLinejoin="round" />
                {hot ? <path key={n} data-hot="" d={p.d} pathLength={1} strokeDasharray="1 1" stroke={mid(b).s.color} /> : null}
                {c ? <><rect x={p.x - 13} y={p.y - 12} width="26" height="24" rx="12" fill={hot ? mid(b).s.color : ink} /><text x={p.x} y={p.y + 5.5} fill={hot ? "#fff" : paper}>{c}</text></> : null}
              </g>
            );
          })}
        </svg>
        {states.map((s) => <div key={s.id} data-on={here === s.id ? "" : undefined} data-new={seen.has(s.id) ? undefined : ""} style={{ left: mid(s.id).x - cw / 2, top: mid(s.id).y - ch / 2, width: cw, height: ch, background: here === s.id ? s.color : undefined }}><i style={{ background: here === s.id ? "#fff" : s.color }} />{s.label}</div>)}
      </div>
    </section>
  );
}
