"use client";

/**
 * Wheel: picks a time, or anything else, on wheels that spin, slow down and click into place.
 *
 * The idea comes from the timer in the iPhone clock. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type WheelColumn = { id: string; /** Said after the value, such as min. */ label: string; values: string[] };

export type WheelProps = {
  columns: WheelColumn[];
  /** Index of the chosen value in every column. */
  value: number[];
  onChange: (v: number[]) => void;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.whl{box-sizing:border-box;width:100%;color:var(--whl-i);background:var(--whl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.whl *{box-sizing:border-box}
.whl p,.whl ul,.whl ol{margin:0;padding:0;list-style:none}
:where(.whl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.whl :focus-visible{outline:3px solid var(--whl-i);outline-offset:2px}
.whl-box{position:relative;display:flex;justify-content:center;height:220px;overflow:hidden;border-radius:26px;touch-action:none;user-select:none;-webkit-user-select:none}
.whl-band{position:absolute;left:0;right:0;top:88px;height:44px;border-radius:14px;background:color-mix(in srgb,var(--whl-i) 8%,transparent)}
.whl-col{position:relative;flex:1 1 0;max-width:190px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:grab;border-radius:22px;outline-offset:-3px!important}.whl-col:active{cursor:grabbing}
.whl-drum{position:relative;width:52px;height:44px;perspective:700px}
.whl-drum>div{position:absolute;inset:0;transform-style:preserve-3d;transform:translateZ(-114px)}
.whl-drum span{position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-end;font-size:27px;font-weight:500;letter-spacing:-.03em;font-variant-numeric:tabular-nums;backface-visibility:hidden;white-space:nowrap}
.whl-col>b{font-weight:600;font-size:17px}
@media (prefers-reduced-motion:reduce){.whl,.whl *{transition:none!important;animation:none!important}}
`;

/** A number that can be put somewhere, or glide there and slow down on its own. */
function useGlide(first: number) {
  const at = useRef(first);
  const raf = useRef(0);
  const [p, setP] = useState(first);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const put = (v: number) => {
    cancelAnimationFrame(raf.current);
    at.current = v;
    setP(v);
  };
  const glide = (to: number, tau = 0.11) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put(to);
    cancelAnimationFrame(raf.current);
    const from = at.current;
    let start = 0;
    const tick = (n: number) => {
      start ||= n;
      const left = (from - to) * Math.exp((start - n) / 1000 / tau);
      if (Math.abs(left) < 0.0015) return put(to);
      at.current = to + left;
      setP(at.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return { p, at, put, glide };
}

const ROW = 44;
const TURN = 22;
function Column({ column, at, onPick }: { column: WheelColumn; at: number; onPick: (i: number) => void }) {
  const g = useGlide(at);
  const aim = useRef(at);
  const box = useRef<HTMLDivElement>(null);
  const hand = useRef<{ y: number; p: number; last: number; t: number; v: number; far: boolean } | null>(null);
  const last = column.values.length - 1;
  const go = (to: number, tau?: number) => {
    const i = Math.max(0, Math.min(last, Math.round(to)));
    aim.current = i;
    g.glide(i, tau);
    if (i !== at) onPick(i);
  };
  const goRef = useRef(go);
  const glideRef = useRef(g.glide);
  useEffect(() => {
    goRef.current = go;
    glideRef.current = g.glide;
  });
  // Somebody else changed the value: roll there.
  useEffect(() => {
    if (aim.current === at) return;
    aim.current = at;
    glideRef.current(at);
  }, [at]);
  useEffect(() => {
    const el = box.current!;
    let sum = 0;
    const wheel = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      sum += e.deltaY;
      if (Math.abs(sum) < 30) return;
      goRef.current(aim.current + Math.sign(sum) * Math.max(1, Math.round(Math.abs(sum) / 100)));
      sum = 0;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    g.put(g.at.current);
    hand.current = { y: e.clientY, p: g.at.current, last: e.clientY, t: e.timeStamp, v: 0, far: false };
  };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    const dt = Math.max(1, e.timeStamp - h.t);
    h.v = h.v * 0.6 + ((h.last - e.clientY) / ROW / dt) * 1000 * 0.4;
    h.last = e.clientY;
    h.t = e.timeStamp;
    if (Math.abs(e.clientY - h.y) > 4) h.far = true;
    const p = h.p + (h.y - e.clientY) / ROW;
    // Past the ends it gets heavy.
    g.put(p < 0 ? p / 3 : p > last ? last + (p - last) / 3 : p);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const h = hand.current;
    hand.current = null;
    if (!h) return;
    if (!h.far) {
      const r = e.currentTarget.getBoundingClientRect();
      return go(g.at.current + Math.round((e.clientY - r.top - r.height / 2) / 38));
    }
    const v = e.timeStamp - h.t > 80 ? 0 : h.v;
    go(g.at.current + v * 0.3, Math.abs(v) > 3 ? 0.3 : 0.11);
  };
  const near = [];
  for (let k = Math.max(0, Math.ceil(g.p - 4)); k <= Math.min(last, Math.floor(g.p + 4)); k++) near.push(k);
  return (
    <div
      ref={box} className="whl-col" role="spinbutton" tabIndex={0} aria-label={column.label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={at} aria-valuetext={`${column.values[at]} ${column.label}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onKeyDown={(e: KeyboardEvent) => {
        const to = { ArrowUp: at - 1, ArrowDown: at + 1, PageUp: at - 10, PageDown: at + 10, Home: 0, End: last }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        go(to);
      }}
    >
      <div className="whl-drum" aria-hidden>
        <div>{near.map((k) => <span key={k} style={{ transform: `rotateX(${((g.p - k) * TURN).toFixed(2)}deg) translateZ(114px)`, opacity: Math.max(0.08, 1 - Math.min(1, Math.abs(g.p - k)) * 0.62 - Math.max(0, Math.abs(g.p - k) - 1) * 0.1) }}>{column.values[k]}</span>)}</div>
      </div>
      <b aria-hidden>{column.label}</b>
    </div>
  );
}

export function Wheel({ columns, value, onChange, label = "Time", ink = "#111113", paper = "#ffffff", className, style }: WheelProps) {
  return (
    <div role="group" aria-label={label} className={`whl${className ? ` ${className}` : ""}`} style={{ "--whl-i": ink, "--whl-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-wheel" precedence="default">{CSS}</style>
      <div className="whl-box">
        <div className="whl-band" />
        {columns.map((c, i) => <Column key={c.id} column={c} at={value[i] ?? 0} onPick={(k) => onChange(columns.map((_, j) => (j === i ? k : (value[j] ?? 0))))} />)}
      </div>
    </div>
  );
}
