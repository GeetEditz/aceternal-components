"use client";

/**
 * Transit: one long job shown like a journey: where from, where to, how long still. The stops light up as it passes.
 *
 * The idea comes from Run Transit by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type TransitProps = {
  from: { name: string; note?: string };
  to: { name: string; note?: string };
  /** Seconds the journey takes. */
  seconds: number;
  /** How much of the way is done, 0 to 1. Leave out to let it run by itself. */
  progress?: number;
  stops?: { at: number; label: string }[];
  words?: { left: string; there: string };
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.tst{box-sizing:border-box;width:100%;color:var(--tst-i);background:var(--tst-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.tst *{box-sizing:border-box}
.tst p,.tst ul,.tst ol{margin:0;padding:0;list-style:none}
:where(.tst) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.tst :focus-visible{outline:3px solid var(--tst-i);outline-offset:2px}
.tst-ends{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;line-height:1.1}.tst-ends p:last-child{text-align:right}.tst-ends b{display:block;font-size:clamp(28px,6.4vw,56px);font-weight:650;letter-spacing:-.055em;line-height:1}.tst-ends span{display:block;margin-top:7px}
.tst svg{display:block;width:100%;overflow:visible;margin:14px 0 4px}
.tst-low{display:flex;justify-content:space-between;gap:16px;font-weight:600;font-variant-numeric:tabular-nums}
.tst svg circle{transition:fill .3s,r .5s cubic-bezier(.3,2,.4,1)}
@media (prefers-reduced-motion:reduce){.tst,.tst *{transition:none!important;animation:none!important}}
`;

/** A clock in seconds that runs while the thing is on screen. With reduced motion it is at the end at once. */
function useClock(ref: RefObject<HTMLElement | null>, end: number, speed = 1, on = true) {
  const at = useRef(0);
  const [t, setT] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!on) return;
    let [last, frame] = [0, 0];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (n: number) => {
      at.current = calm ? end : Math.min(end, at.current + (last ? Math.min(0.05, (n - last) / 1000) * speed : 0));
      last = n;
      setT(at.current);
      frame = at.current < end ? requestAnimationFrame(tick) : 0;
    };
    const eye = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e!.isIntersecting && at.current < end) frame = requestAnimationFrame(tick);
    });
    eye.observe(ref.current!);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref, end, speed, on, run]);
  const seek = (s: number) => {
    at.current = s;
    setT(s);
    setRun((r) => r + 1);
  };
  return [t, seek] as const;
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

const left = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` : s >= 60 ? `${Math.floor(s / 60)} min ${Math.floor(s % 60)} s` : `${Math.ceil(s)} s`);
export function Transit({ from, to, seconds, progress, stops = [], words = { left: "left", there: "Arrived" }, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: TransitProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [t] = useClock(root, seconds, 1, progress === undefined);
  const raw = progress ?? t / seconds;
  // Leaves gently and lands gently.
  const p = progress === undefined ? raw * raw * (3 - 2 * raw) : raw;
  const [x0, x1] = [16, w - 16];
  const base = 104;
  const high = Math.min(84, w * 0.17);
  const dot = (q: number) => ({ x: x0 + (x1 - x0) * q, y: base - 4 * high * q * (1 - q) });
  const path = (q: number) => Array.from({ length: 61 }, (_, i) => dot((i / 60) * q)).map((c, i) => `${i ? "L" : "M"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join("");
  const now = dot(p);
  const turn = (Math.atan2(-4 * high * (1 - 2 * p), x1 - x0) * 180) / Math.PI;
  const passed = [...stops].reverse().find((s) => p >= s.at);
  return (
    <section ref={root} role="progressbar" aria-label={`${from.name} to ${to.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} className={`tst${className ? ` ${className}` : ""}`} style={{ "--tst-i": ink, "--tst-p": paper, "--tst-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-transit" precedence="default">{CSS}</style>
      <div className="tst-ends"><p><b>{from.name}</b><span>{from.note}</span></p><p><b>{to.name}</b><span>{to.note}</span></p></div>
      <svg height="122" aria-hidden>
        <path d={path(1)} fill="none" stroke={ink} strokeWidth="4" strokeDasharray="0 11" strokeLinecap="round" opacity=".25" />
        <path d={path(p)} fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" />
        <circle cx={x0} cy={base} r="9" fill={accent} /><circle cx={x1} cy={base} r={p >= 1 ? 15 : 9} fill={p >= 1 ? accent : paper} stroke={p >= 1 ? accent : ink} strokeWidth="4" />
        {stops.map((s) => <circle key={s.label} cx={dot(s.at).x} cy={dot(s.at).y} r={p >= s.at ? 9 : 6} fill={p >= s.at ? accent : paper} stroke={p >= s.at ? paper : ink} strokeWidth="3" />)}
        {p < 1 ? <g transform={`translate(${now.x} ${now.y}) rotate(${turn.toFixed(1)})`}><circle r="19" fill={ink} stroke={paper} strokeWidth="4" /><path d="M-7 0H7M1.500 -6L7.500 0L1.500 6" fill="none" stroke={paper} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g> : null}
      </svg>
      <p className="tst-low"><span>{p >= 1 ? words.there : (passed?.label ?? "")}</span><span>{p >= 1 ? "100%" : `${left(seconds * (1 - raw))} ${words.left}`}</span></p>
    </section>
  );
}
