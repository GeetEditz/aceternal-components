"use client";

/**
 * ToolDots: which tools were used on which day, as a field of dots. The more they were used, the larger the dot.
 *
 * The idea comes from Tool Activity by affectUI. This is an independent version of it.
 */

import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type ToolRow = { id: string; label: string; color: string; /** Uses for each day. */ days: number[] };
export type ToolDotsProps = {
  tools: ToolRow[];
  /** One name for each day. */
  days: string[];
  unit?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.tdt{box-sizing:border-box;width:100%;color:var(--tdt-i);background:var(--tdt-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.tdt *{box-sizing:border-box}
.tdt p,.tdt ul,.tdt ol{margin:0;padding:0;list-style:none}
:where(.tdt) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.tdt :focus-visible{outline:3px solid var(--tdt-i);outline-offset:2px}
.tdt-top{display:flex;align-items:baseline;gap:10px;margin-bottom:18px}.tdt-top b{font-size:clamp(38px,7vw,58px);font-weight:650;letter-spacing:-.055em;line-height:1;font-variant-numeric:tabular-nums}.tdt-top span:last-child{margin-left:auto;text-align:right}
.tdt-map{display:grid;grid-template-columns:auto 1fr;gap:0 18px;align-items:center}
.tdt-map>b{font-weight:600;white-space:nowrap}
.tdt-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
.tdt-row span{height:44px;display:grid;place-items:center}.tdt-row span i{width:min(30px,86%);aspect-ratio:1;border-radius:50%;transition:transform .45s cubic-bezier(.3,1.7,.4,1),opacity .2s;animation:tdt-in .5s cubic-bezier(.3,1.5,.4,1) both}@keyframes tdt-in{from{opacity:0;scale:.2}}
.tdt-field{position:relative;border-radius:14px;touch-action:pan-y;cursor:crosshair}
.tdt-field>u{position:absolute;top:0;bottom:0;border-radius:12px;background:color-mix(in srgb,var(--tdt-i) 6%,var(--tdt-p));transition:left .3s cubic-bezier(.3,1.4,.4,1),opacity .2s}
.tdt-days{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);text-align:center;font-size:15px;padding-top:6px;font-variant-numeric:tabular-nums}.tdt-days span{white-space:nowrap;display:flex;justify-content:center}
.tdt-names{display:grid;font-weight:600}.tdt-names span{height:44px;display:flex;align-items:center;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.tdt,.tdt *{transition:none!important;animation:none!important}}
`;

export function ToolDots({ tools, days, unit = "uses", label = "Tools by day", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: ToolDotsProps) {
  const [day, setDay] = useState<number | null>(null);
  const n = days.length;
  const most = Math.max(...tools.flatMap((t) => t.days));
  const sum = (d: number | null) => tools.reduce((a, t) => a + (d === null ? t.days.reduce((x, y) => x + y, 0) : t.days[d]!), 0);
  const best = day === null ? null : tools.reduce((a, b) => (b.days[day]! > a.days[day]! ? b : a));
  const find = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setDay(Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n))));
  };
  const key = (e: KeyboardEvent) => {
    const to = { ArrowLeft: (day ?? n) - 1, ArrowRight: (day ?? -1) + 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setDay(Math.min(n - 1, Math.max(0, to)));
  };
  return (
    <section aria-label={label} className={`tdt${className ? ` ${className}` : ""}`} style={{ "--tdt-i": ink, "--tdt-p": paper, "--tdt-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-tooldots" precedence="default">{CSS}</style>
      <div className="tdt-top"><b>{sum(day).toLocaleString("en")}</b><span>{unit}</span><span>{day === null ? `${n} days` : `${days[day]}, mostly ${best!.label}`}</span></div>
      <div className="tdt-map">
        <div className="tdt-names">{tools.map((t) => <span key={t.id}>{t.label}</span>)}</div>
        <div className="tdt-field" role="slider" tabIndex={0} aria-label={label} aria-valuemin={1} aria-valuemax={n} aria-valuenow={(day ?? n - 1) + 1} aria-valuetext={day === null ? `${sum(null)} ${unit}` : `${days[day]}: ${tools.map((t) => `${t.label} ${t.days[day]}`).join(", ")}`} onKeyDown={key} onPointerMove={find} onPointerDown={find} onPointerLeave={() => setDay(null)} onBlur={() => setDay(null)}>
          <u style={{ left: `${((day ?? 0) / n) * 100}%`, width: `${100 / n}%`, opacity: day === null ? 0 : 1 }} />
          {tools.map((t, k) => <div key={t.id} className="tdt-row">{t.days.map((d, i) => <span key={i}><i style={{ background: d ? t.color : `color-mix(in srgb, ${ink} 14%, ${paper})`, transform: `scale(${(d ? 0.34 + 0.66 * Math.sqrt(d / most) : 0.2) * (day === i ? 1.12 : 1)})`, opacity: day !== null && day !== i ? 0.45 : 1, animationDelay: `${i * 22 + k * 30}ms` }} /></span>)}</div>)}
        </div>
        <span />
        <div className="tdt-days" aria-hidden>{days.map((d, i) => <span key={d}>{i % Math.ceil(n / 5) === 0 ? d : ""}</span>)}</div>
      </div>
    </section>
  );
}
