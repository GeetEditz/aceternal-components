"use client";

/**
 * Forecast: what was used until now and where it is going. The past is a line, the future a fan that gets wider.
 *
 * The idea comes from Token Forecast by affectUI. This is an independent version of it.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";

export type ForecastPoint = { label: string; value: number };
export type ForecastProps = {
  past: ForecastPoint[];
  ahead: ForecastPoint[];
  /** How much wider the likely range gets with each step, as a part of the value. */
  doubt?: number;
  marks?: { /** Index in the past. */ at: number; label: string }[];
  limit?: number;
  limitText?: string;
  format?: (n: number) => string;
  title?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.fcs{box-sizing:border-box;width:100%;color:var(--fcs-i);background:var(--fcs-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.fcs *{box-sizing:border-box}
.fcs p,.fcs ul,.fcs ol{margin:0;padding:0;list-style:none}
:where(.fcs) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.fcs :focus-visible{outline:3px solid var(--fcs-i);outline-offset:2px}
.fcs-top{display:flex;align-items:flex-end;gap:12px;margin-bottom:14px}.fcs-top b{font-size:clamp(38px,7vw,58px);font-weight:650;letter-spacing:-.055em;line-height:1;font-variant-numeric:tabular-nums}.fcs-top span:last-child{margin-left:auto;text-align:right;line-height:1.25}
.fcs svg{border-radius:14px;display:block;width:100%;overflow:visible;touch-action:pan-y;cursor:crosshair}.fcs text{font-size:15px;font-weight:500;fill:var(--fcs-i)}
.fcs-clip{animation:fcs-in 1.6s cubic-bezier(.5,0,.15,1) both}@keyframes fcs-in{from{width:0}}
@media (prefers-reduced-motion:reduce){.fcs,.fcs *{transition:none!important;animation:none!important}}
`;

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

export function Forecast({ past, ahead, doubt = 0.07, marks = [], limit, limitText = "Limit", format = (n) => n.toLocaleString("en"), title = "Use", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: ForecastProps) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [on, setOn] = useState<number | null>(null);
  const all = [...past, ...ahead];
  const now = past.length - 1;
  const H = w < 560 ? 260 : 330;
  const wide = (i: number, k: number) => (i <= now ? 0 : all[i]!.value * doubt * k * Math.sqrt(i - now));
  const top = Math.max(limit ?? 0, ...all.map((p, i) => p.value + wide(i, 2))) * 1.08;
  const x = (i: number) => (i / (all.length - 1)) * (w - 20) + 10;
  const y = (v: number) => 24 + (1 - v / top) * (H - 60);
  const line = (list: number[], at = 0) => list.map((v, i) => `${i ? "L" : "M"}${x(i + at).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const fan = (k: number) => {
    const ids = all.map((_, i) => i).slice(now);
    return `M${ids.map((i) => `${x(i).toFixed(1)} ${y(all[i]!.value + wide(i, k)).toFixed(1)}`).join("L")}L${ids.reverse().map((i) => `${x(i).toFixed(1)} ${y(all[i]!.value - wide(i, k)).toFixed(1)}`).join("L")}Z`;
  };
  const i = on ?? all.length - 1;
  const p = all[i]!;
  const find = (cx: number, r: DOMRect) => setOn(Math.min(all.length - 1, Math.max(0, Math.round(((cx - r.left - 10) / (w - 20)) * (all.length - 1)))));
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    setOn(Math.min(all.length - 1, Math.max(0, i + d)));
  };
  const says = i > now ? `${p.label}, likely ${format(p.value - wide(i, 1))} to ${format(p.value + wide(i, 1))}` : p.label;
  return (
    <section ref={root} aria-label={title} className={`fcs${className ? ` ${className}` : ""}`} style={{ "--fcs-i": ink, "--fcs-p": paper, "--fcs-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-forecast" precedence="default">{CSS}</style>
      <div className="fcs-top"><b>{format(p.value)}</b><span>{title}</span><span>{says}</span></div>
      <svg height={H} role="slider" tabIndex={0} aria-label={title} aria-valuemin={0} aria-valuemax={all.length - 1} aria-valuenow={i} aria-valuetext={`${format(p.value)}, ${says}`} onKeyDown={key} onPointerMove={(e) => find(e.clientX, e.currentTarget.getBoundingClientRect())} onPointerDown={(e) => find(e.clientX, e.currentTarget.getBoundingClientRect())} onPointerLeave={() => setOn(null)}>
        <clipPath id={id}><rect className="fcs-clip" x="-10" y="-20" width={w + 20} height={H + 40} /></clipPath>
        {marks.map((m) => <g key={m.label}><path d={`M${x(m.at)} 26V${y(0)}`} stroke={ink} strokeWidth="1.5" opacity=".25" /><text x={x(m.at)} y="17" textAnchor={m.at < all.length * 0.15 ? "start" : "middle"}>{m.label}</text></g>)}
        {limit ? <g><path d={`M0 ${y(limit)}H${w}`} stroke="#d8330f" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" /><text x="0" y={y(limit) - 9} style={{ fill: "#c42d0c", fontWeight: 650 }}>{limitText}</text></g> : null}
        <g clipPath={`url(#${id})`}>
          <path d={`${line(past.map((q) => q.value))}V${y(0)}H${x(0)}Z`} fill={accent} opacity=".1" />
          <path d={fan(2)} fill={accent} opacity=".14" /><path d={fan(1)} fill={accent} opacity=".26" />
          <path d={line(past.map((q) => q.value))} fill="none" stroke={accent} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
          <path d={line(all.slice(now).map((q) => q.value), now)} fill="none" stroke={accent} strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round" />
        </g>
        <path d={`M0 ${y(0)}H${w}`} stroke={ink} strokeWidth="1.5" opacity=".2" />
        <circle cx={x(now)} cy={y(past[now]!.value)} r="7" fill={paper} stroke={accent} strokeWidth="4" />
        {on === null ? null : <g><path d={`M${x(i)} 26V${y(0)}`} stroke={ink} strokeWidth="2" /><circle cx={x(i)} cy={y(p.value)} r="8" fill={ink} stroke={paper} strokeWidth="3" /></g>}
        {all.map((q, k) => (k % Math.ceil(all.length / (w < 560 ? 4 : 8)) === 0 ? <text key={q.label} x={x(k)} y={H - 6} textAnchor={k ? "middle" : "start"} dx={k ? 0 : -10}>{q.label}</text> : null))}
      </svg>
    </section>
  );
}
