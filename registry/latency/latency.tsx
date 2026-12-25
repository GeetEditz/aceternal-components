"use client";

/**
 * Latency: how long something takes, hour by hour. Each bar runs from the usual time to the slowest, and slow ones change colour. Drag the limit to where it hurts.
 *
 * The idea comes from Latency Range by affectUI. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties } from "react";

export type Hour = { label: string; /** The usual time. */ low: number; /** The slowest five in a hundred. */ high: number };
export type LatencyProps = {
  hours: Hour[];
  defaultLimit?: number;
  unit?: string;
  onLimit?: (limit: number) => void;
  /** Colour of bars above the limit. */
  alarm?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.lat{box-sizing:border-box;width:100%;color:var(--lat-i);background:var(--lat-p);font-size:16px;letter-spacing:-.01em}
.lat button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.lat :focus-visible{outline:3px solid var(--lat-i);outline-offset:2px}
.lat-top{display:flex;gap:24px;margin:0 0 18px;flex-wrap:wrap}.lat-top span{display:grid;font-size:15px}.lat-top b{font-size:34px;font-weight:650;letter-spacing:-.045em;line-height:1.05;font-variant-numeric:tabular-nums}
.lat-map{position:relative;height:260px;touch-action:none;cursor:ns-resize;-webkit-user-select:none;user-select:none}
.lat-map>i{position:absolute;border-radius:99px;translate:-50% 0;background:var(--lat-a);animation:lat-in .7s cubic-bezier(.3,1.2,.4,1) both;transition:background-color .25s;transform-origin:50% 100%}
.lat-map>i[data-slow]{background:var(--lat-w)}.lat-map>i[data-dim]{opacity:.35}
@keyframes lat-in{from{transform:scaleY(0)}}
.lat-line{position:absolute;left:0;right:0;height:44px;translate:0 50%;display:flex;align-items:center}
.lat-line::before{content:"";flex:1;height:2px;background:var(--lat-i)}
.lat-line b{padding:0 12px;height:32px;display:grid;place-items:center;border-radius:16px;background:var(--lat-i);color:var(--lat-p);font-size:15px;font-weight:600;font-variant-numeric:tabular-nums}
.lat-map input{position:absolute;inset:0;opacity:0;pointer-events:none}.lat-map:has(:focus-visible) .lat-line b{outline:3px solid var(--lat-a);outline-offset:2px}
.lat-x{display:flex;justify-content:space-between;margin-top:10px;font-size:14px;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.lat,.lat *{transition:none!important;animation:none!important}}
`;

export function Latency({ hours, defaultLimit, unit = "s", onLimit, alarm = "#ff4b2b", label = "Slowest time that is fine", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: LatencyProps) {
  const top = Math.max(...hours.map((h) => h.high)) * 1.08;
  const [limit, setLimit] = useState(defaultLimit ?? top * 0.6);
  const [over, setOver] = useState<number | null>(null);
  const map = useRef<HTMLDivElement>(null);
  const slow = hours.filter((h) => h.high > limit).length;
  const set = (n: number) => {
    const v = Math.round(Math.max(0, Math.min(top, n)) * 10) / 10;
    setLimit(v);
    onLimit?.(v);
  };
  const drag = (y: number) => {
    const r = map.current!.getBoundingClientRect();
    set((1 - (y - r.top) / r.height) * top);
  };
  const h = over === null ? null : hours[over]!;
  const avg = hours.reduce((a, q) => a + q.low, 0) / hours.length;
  return (
    <section className={`lat${className ? ` ${className}` : ""}`} style={{ "--lat-i": ink, "--lat-p": paper, "--lat-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-latency" precedence="default">{CSS}</style>
      <p className="lat-top"><span><b>{(h?.low ?? avg).toFixed(1)} {unit}</b>{h ? `usual at ${h.label}` : "usual"}</span><span><b>{(h?.high ?? Math.max(...hours.map((q) => q.high))).toFixed(1)} {unit}</b>slowest</span><span><b>{slow} of {hours.length}</b>hours too slow</span></p>
      <div ref={map} className="lat-map" style={{ "--lat-w": alarm } as CSSProperties} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e.clientY); }} onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOver(Math.max(0, Math.min(hours.length - 1, Math.floor(((e.clientX - r.left) / r.width) * hours.length))));
        if (e.buttons) drag(e.clientY);
      }} onPointerLeave={() => setOver(null)}>
        {hours.map((q, i) => <i key={q.label} data-slow={q.high > limit || undefined} data-dim={(over !== null && over !== i) || undefined} style={{ left: `${((i + 0.5) / hours.length) * 100}%`, bottom: `${(q.low / top) * 100}%`, height: `${((q.high - q.low) / top) * 100}%`, width: `min(${56 / hours.length}%, 18px)`, animationDelay: `${i * 22}ms` }} />)}
        <div className="lat-line" style={{ bottom: `${(limit / top) * 100}%` }}><b>{limit.toFixed(1)} {unit}</b></div>
        <input type="range" aria-label={label} min={0} max={top} step={0.1} value={limit} onChange={(e) => set(+e.target.value)} />
      </div>
      <div className="lat-x" aria-hidden="true">{hours.filter((_, i) => i % Math.ceil(hours.length / 6) === 0).map((q) => <span key={q.label}>{q.label}</span>)}</div>
    </section>
  );
}
