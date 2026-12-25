"use client";

/**
 * TimeSplit: where the time of a week went, as a row of thin ticks. Point at a part and its ticks stand up.
 *
 * The idea comes from Agent Time Split by affectUI. This is an independent version of it.
 */

import { useState, type CSSProperties } from "react";

export type TimePart = { id: string; label: string; minutes: number; color: string };
export type TimeSplitProps = {
  parts: TimePart[];
  title?: string;
  ticks?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.tsl{box-sizing:border-box;width:100%;color:var(--tsl-i);background:var(--tsl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.tsl *{box-sizing:border-box}
.tsl p,.tsl ul,.tsl ol{margin:0;padding:0;list-style:none}
:where(.tsl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.tsl :focus-visible{outline:3px solid var(--tsl-i);outline-offset:2px}
.tsl-top{display:flex;align-items:flex-end;justify-content:space-between;gap:16px}.tsl-top b{font-size:clamp(38px,7vw,58px);font-weight:650;letter-spacing:-.055em;line-height:1;font-variant-numeric:tabular-nums}
.tsl-ticks{display:flex;align-items:center;gap:clamp(1.5px,.4vw,4px);height:104px;margin:14px 0}
.tsl-ticks i{flex:1;height:56px;border-radius:4px;transform-origin:50% 50%;animation:tsl-in .5s cubic-bezier(.3,1.6,.4,1) both;transition:height .45s cubic-bezier(.3,1.7,.4,1),opacity .25s}@keyframes tsl-in{from{transform:scaleY(0)}}
.tsl-parts{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px}
.tsl-parts button{all:unset;box-sizing:border-box;cursor:pointer;padding:12px 14px;border-radius:14px;display:grid;line-height:1.3;transition:background .2s}.tsl-parts button[data-on]{background:color-mix(in srgb,var(--tsl-i) 6%,var(--tsl-p))}.tsl-parts button:focus-visible{outline:3px solid var(--tsl-i)}
.tsl-parts span{display:flex;align-items:center;gap:8px}.tsl-parts span i{width:12px;height:12px;border-radius:4px}.tsl-parts b{font-size:21px;font-weight:650;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.tsl,.tsl *{transition:none!important;animation:none!important}}
`;

const say = (m: number) => `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, "0")}m`;
export function TimeSplit({ parts, title = "This week", ticks = 72, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: TimeSplitProps) {
  const [on, setOn] = useState<string | null>(null);
  const total = parts.reduce((a, p) => a + p.minutes, 0);
  const whose = Array.from({ length: ticks }, (_, i) => {
    let left = ((i + 0.5) / ticks) * total;
    return parts.find((p) => (left -= p.minutes) <= 0) ?? parts[parts.length - 1]!;
  });
  const pick = parts.find((p) => p.id === on);
  return (
    <section aria-label={title} className={`tsl${className ? ` ${className}` : ""}`} style={{ "--tsl-i": ink, "--tsl-p": paper, "--tsl-a": accent, ...style } as CSSProperties} onPointerLeave={() => setOn(null)}>
      <style href="aceternal-timesplit" precedence="default">{CSS}</style>
      <div className="tsl-top"><b>{say(pick?.minutes ?? total)}</b><span>{pick?.label ?? title}</span></div>
      <div className="tsl-ticks" aria-hidden>{whose.map((p, i) => <i key={i} onPointerEnter={() => setOn(p.id)} style={{ background: p.color, height: on === p.id ? 100 : undefined, opacity: on && on !== p.id ? 0.3 : 1, animationDelay: `${i * 7}ms`, transitionDelay: on ? `${(i % 9) * 9}ms` : "0ms" }} />)}</div>
      <div className="tsl-parts">{parts.map((p) => <button key={p.id} type="button" aria-pressed={on === p.id} data-on={on === p.id ? "" : undefined} onPointerEnter={() => setOn(p.id)} onFocus={() => setOn(p.id)} onBlur={() => setOn(null)} onClick={() => setOn(p.id)}><span><i style={{ background: p.color }} />{p.label}</span><b>{say(p.minutes)}</b><span>{Math.round((p.minutes / total) * 100)}%</span></button>)}</div>
    </section>
  );
}
