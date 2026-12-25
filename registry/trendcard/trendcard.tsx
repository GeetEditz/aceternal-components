"use client";

/**
 * TrendCard: one large number and the lines it is made of. Point at a day and the number, the date and every line answer.
 *
 * The idea comes from KPI Chart by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

export type Trend = { id: string; label: string; color: string; values: number[] };
export type TrendCardProps = {
  title: string;
  lines: Trend[];
  days: string[];
  format?: (n: number) => string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.trc{box-sizing:border-box;width:100%;color:var(--trc-i);background:var(--trc-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.trc *{box-sizing:border-box}
.trc p,.trc ul,.trc ol{margin:0;padding:0;list-style:none}
:where(.trc) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.trc :focus-visible{outline:3px solid var(--trc-i);outline-offset:2px}
.trc-top{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap}.trc-top p{line-height:1.2}.trc-top p b{display:block;font-size:clamp(40px,8vw,64px);font-weight:650;letter-spacing:-.06em;line-height:1;font-variant-numeric:tabular-nums;margin-top:4px}
.trc-top>span{margin-bottom:6px;padding:5px 12px;border-radius:14px;font-weight:650;color:#fff;font-variant-numeric:tabular-nums}
.trc svg{border-radius:14px;display:block;width:100%;margin:18px 0 12px;overflow:visible;touch-action:pan-y;cursor:crosshair}.trc svg text{font-size:15px;fill:var(--trc-i)}
.trc svg path[data-l]{fill:none;stroke-width:4;stroke-linecap:round;stroke-linejoin:round;transition:opacity .25s;animation:trc-in 1.3s cubic-bezier(.5,0,.15,1) both}@keyframes trc-in{from{stroke-dashoffset:1}}
.trc-keys{display:flex;flex-wrap:wrap;gap:6px}.trc-keys button{border:0;background:color-mix(in srgb,var(--trc-i) 6%,var(--trc-p));border-radius:22px;height:44px;padding:0 16px;display:flex;align-items:center;gap:9px;font-weight:600;cursor:pointer;transition:opacity .2s;font-variant-numeric:tabular-nums}.trc-keys button i{width:12px;height:12px;border-radius:50%}.trc-keys button[aria-pressed=false]{opacity:.45}
@media (prefers-reduced-motion:reduce){.trc,.trc *{transition:none!important;animation:none!important}}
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

export function TrendCard({ title, lines, days, format = (n) => n.toLocaleString("en"), ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: TrendCardProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [day, setDay] = useState<number | null>(null);
  const [off, setOff] = useState<string[]>([]);
  const show = lines.filter((l) => !off.includes(l.id));
  const H = w < 560 ? 210 : 280;
  const n = days.length;
  const top = Math.max(1, ...show.flatMap((l) => l.values)) * 1.08;
  const x = (i: number) => 8 + (i / (n - 1)) * (w - 16);
  const y = (v: number) => 8 + (1 - v / top) * (H - 42);
  const sum = (i: number) => show.reduce((a, l) => a + l.values[i]!, 0);
  const total = days.reduce((a, _, i) => a + sum(i), 0);
  const now = day === null ? total : sum(day);
  const half = Math.floor(n / 2);
  const [a, b] = day === null ? [days.slice(0, half).reduce((s, _, i) => s + sum(i), 0), days.slice(-half).reduce((s, _, i) => s + sum(n - half + i), 0)] : [sum(Math.max(0, day - 1)), sum(day)];
  const grew = a ? Math.round(((b - a) / a) * 100) : 0;
  const find = (e: PointerEvent<SVGSVGElement>) => setDay(Math.min(n - 1, Math.max(0, Math.round(((e.clientX - e.currentTarget.getBoundingClientRect().left - 8) / (w - 16)) * (n - 1)))));
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    setDay(Math.min(n - 1, Math.max(0, (day ?? (d > 0 ? -1 : n)) + d)));
  };
  return (
    <section ref={root} aria-label={title} className={`trc${className ? ` ${className}` : ""}`} style={{ "--trc-i": ink, "--trc-p": paper, "--trc-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-trendcard" precedence="default">{CSS}</style>
      <div className="trc-top"><p>{day === null ? title : `${title}, ${days[day]}`}<b>{format(now)}</b></p><span style={{ background: grew < 0 ? "#d8330f" : "#0b7a50" }}>{grew < 0 ? "" : "+"}{grew}%</span></div>
      <svg height={H} role="slider" tabIndex={0} aria-label={title} aria-valuemin={0} aria-valuemax={n - 1} aria-valuenow={day ?? n - 1} aria-valuetext={day === null ? format(total) : `${days[day]}: ${show.map((l) => `${l.label} ${format(l.values[day]!)}`).join(", ")}`} onKeyDown={key} onPointerMove={find} onPointerDown={find} onPointerLeave={() => setDay(null)} onBlur={() => setDay(null)}>
        {[0, 0.5, 1].map((k) => <path key={k} d={`M0 ${y(top * k * 0.92)}H${w}`} stroke={ink} opacity=".12" />)}
        {day === null ? null : <path d={`M${x(day)} 0V${y(0)}`} stroke={ink} strokeWidth="2" />}
        {lines.map((l, i) => <path key={l.id} data-l="" d={l.values.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)} ${y(v).toFixed(1)}`).join("")} pathLength={1} strokeDasharray="1 1" stroke={l.color} style={{ opacity: off.includes(l.id) ? 0 : 1, animationDelay: `${i * 90}ms` }} />)}
        {day === null ? null : show.map((l) => <circle key={l.id} cx={x(day)} cy={y(l.values[day]!)} r="7" fill={l.color} stroke={paper} strokeWidth="3" />)}
        {days.map((d, i) => (i % Math.ceil(n / (w < 560 ? 3 : 6)) === 0 ? <text key={d} x={x(i)} y={H - 6} textAnchor={i ? "middle" : "start"}>{d}</text> : null))}
      </svg>
      <div className="trc-keys">{lines.map((l) => <button key={l.id} type="button" aria-pressed={!off.includes(l.id)} onClick={() => setOff((o) => (o.includes(l.id) ? o.filter((q) => q !== l.id) : o.length < lines.length - 1 ? [...o, l.id] : o))}><i style={{ background: l.color }} />{l.label} {format(day === null ? l.values.reduce((s, v) => s + v, 0) : l.values[day]!)}</button>)}</div>
    </section>
  );
}
