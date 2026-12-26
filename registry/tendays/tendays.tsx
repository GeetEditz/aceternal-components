"use client";

/**
 * TenDays: the weather ahead, every day as a bar on one scale from the coldest to the warmest. Press a day and it opens into its hours.
 *
 * The idea comes from the ten-day forecast in Apple Weather. This is an independent version of it.
 */

import { useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type Sky = "sun" | "part" | "cloud" | "rain" | "storm" | "snow";
export type TenDay = { id: string; label: string; low: number; high: number; sky: Sky; /** 24 temperatures, one an hour. */ hours: number[]; /** Chance of rain in percent. */ rain?: number };

export type TenDaysProps = {
  days: TenDay[];
  /** Temperature right now, marked on the first day. */
  now?: number;
  /** Id of the day that is open at first. */
  open?: string;
  onOpen?: (id: string | null) => void;
  unit?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.tnd{box-sizing:border-box;width:100%;color:var(--tnd-i);background:var(--tnd-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.tnd *{box-sizing:border-box}
.tnd p,.tnd ul,.tnd ol{margin:0;padding:0;list-style:none}
:where(.tnd) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.tnd :focus-visible{outline:3px solid var(--tnd-i);outline-offset:2px}
.tnd{border-radius:26px;padding:8px 20px}
.tnd li+li{border-top:1.5px solid color-mix(in srgb,var(--tnd-i) 18%,transparent)}
.tnd-row{display:grid;grid-template-columns:minmax(62px,1fr) 56px 38px minmax(70px,2.600fr) 38px;gap:10px;align-items:center;width:100%;height:58px;padding:0;border:0;background:none;text-align:left;font-size:19px!important;font-weight:600!important;cursor:pointer;font-variant-numeric:tabular-nums}
.tnd-sky{display:flex;align-items:center;gap:5px;font-size:15px}.tnd-sky svg{width:30px;height:30px;flex:none}
.tnd-low{text-align:right;opacity:.75}.tnd-high{text-align:right}
.tnd-bar{position:relative;height:7px;border-radius:4px;background:color-mix(in srgb,#000 24%,transparent)}.tnd-bar i{position:absolute;top:0;bottom:0;border-radius:4px;overflow:hidden;transition:left .5s,right .5s}.tnd-bar i b{position:absolute;top:0;bottom:0}.tnd-bar u{position:absolute;top:50%;width:13px;height:13px;margin:-6.5px;border-radius:50%;background:#fff;border:3px solid var(--tnd-p)}
.tnd-more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .42s cubic-bezier(.3,.9,.3,1)}.tnd-more[data-on]{grid-template-rows:1fr}.tnd-more>div{overflow:hidden;min-height:0;visibility:hidden;transition:visibility 0s .4s}.tnd-more[data-on]>div{visibility:visible;transition-delay:0s}
.tnd-day{position:relative;height:138px;margin:4px 0 16px;touch-action:pan-y;cursor:ew-resize}.tnd-day>svg{position:absolute;left:0;top:34px;width:100%;height:74px;overflow:visible}.tnd-day p{position:absolute;top:0;font-weight:650;font-size:17px;white-space:nowrap;font-variant-numeric:tabular-nums}.tnd-day u{position:absolute;width:15px;height:15px;margin:-7.5px;border-radius:50%;background:#fff;border:3px solid var(--tnd-p)}.tnd-ax{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;font-size:15px;opacity:.8}
.tnd-day>svg{clip-path:inset(-9px 100% -9px -9px);transition:clip-path .8s .1s cubic-bezier(.4,0,.2,1)}.tnd-more[data-on] .tnd-day>svg{clip-path:inset(-9px)}
@media(max-width:480px){.tnd{padding:6px 14px}.tnd-row{gap:8px;grid-template-columns:52px 52px 32px minmax(50px,1fr) 32px;font-size:17px!important}.tnd-sky svg{width:26px;height:26px}.tnd-sky{gap:2px}}
@media (prefers-reduced-motion:reduce){.tnd,.tnd *{transition:none!important;animation:none!important}}
`;

const cloud = "M8 23a6 6 0 0 1 .6-12A8 8 0 0 1 24 12.500a5.300 5.300 0 0 1-.6 10.500z";
const SKY: Record<Sky, [string, ReactNode]> = {
  sun: ["Sunny", <><circle cx="16" cy="16" r="6.500" fill="#ffd21f" /><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.800 6.800l2.800 2.800M22.400 22.400l2.800 2.800M6.800 25.200l2.800-2.800M22.400 9.600l2.800-2.800" stroke="#ffd21f" strokeWidth="2.600" strokeLinecap="round" /></>],
  part: ["Sun and clouds", <><circle cx="21" cy="11" r="7" fill="#ffd21f" /><path d={cloud} fill="#fff" transform="translate(-2 4)" /></>],
  cloud: ["Cloudy", <path key="c" d={cloud} fill="#fff" />],
  rain: ["Rain", <><path d={cloud} fill="#fff" transform="translate(0 -5)" /><path d="M10 22l-2 6M16.500 22l-2 6M23 22l-2 6" stroke="#8fd8ff" strokeWidth="2.600" strokeLinecap="round" /></>],
  storm: ["Thunder", <><path d={cloud} fill="#fff" transform="translate(0 -5)" /><path d="M17.500 17l-6 8h4.500l-2 6 7-8.500h-4.500z" fill="#ffd21f" /></>],
  snow: ["Snow", <><path d={cloud} fill="#fff" transform="translate(0 -5)" />{[[9, 23], [16, 26], [23, 23]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="#fff" />)}</>],
};
const HEAT: [number, string][] = [[-10, "#a78bff"], [0, "#6fb7ff"], [9, "#5fe0d8"], [16, "#a8e05f"], [22, "#ffd21f"], [28, "#ff9a2e"], [35, "#ff5a3c"]];

export function TenDays({ days, now, open: first = "", onOpen, unit = "°", ink = "#ffffff", paper = "#2057d6", className, style }: TenDaysProps) {
  const [open, setOpen] = useState<string | null>(first || null);
  const [hour, setHour] = useState<number | null>(null);
  const min = Math.min(...days.map((d) => d.low)), max = Math.max(...days.map((d) => d.high)), all = max - min || 1;
  const pos = (v: number) => ((v - min) / all) * 100;
  // One colour scale for all bars: 15 degrees has the same colour everywhere.
  const paint = `linear-gradient(90deg,${HEAT.map(([t, c]) => `${c} ${pos(t).toFixed(1)}%`).join(",")})`;
  const read = (e: PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); setHour(Math.max(0, Math.min(23, Math.round(((e.clientX - r.left) / r.width) * 23)))); };
  return (
    <div className={`tnd${className ? ` ${className}` : ""}`} style={{ "--tnd-i": ink, "--tnd-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-tendays" precedence="default">{CSS}</style>
      <ul>
        {days.map((d, i) => {
          const on = open === d.id, lo = Math.min(...d.hours), hi = Math.max(...d.hours), y = (v: number) => 6 + (1 - (v - lo) / (hi - lo || 1)) * 62;
          const line = d.hours.map((v, h) => { const x = (h / 23) * 100; if (!h) return `M0 ${y(v).toFixed(1)}`; const px = ((h - 1) / 23) * 100, m = (x + px) / 2; return `C${m.toFixed(2)} ${y(d.hours[h - 1]!).toFixed(1)} ${m.toFixed(2)} ${y(v).toFixed(1)} ${x.toFixed(2)} ${y(v).toFixed(1)}`; }).join("");
          const at = on && hour !== null ? hour : d.hours.indexOf(hi);
          const left = pos(d.low), right = 100 - pos(d.high), wide = Math.max(0.1, 100 - left - right);
          return (
            <li key={d.id}>
              <button type="button" className="tnd-row" aria-expanded={on} aria-label={`${d.label}, ${SKY[d.sky][0]}, ${d.low} to ${d.high} degrees`} onClick={() => { const n = on ? null : d.id; setOpen(n); setHour(null); onOpen?.(n); }}>
                <span>{d.label}</span>
                <span className="tnd-sky"><svg viewBox="0 0 32 32" fill="none" aria-hidden>{SKY[d.sky][1]}</svg>{d.rain ? `${d.rain}%` : null}</span>
                <span className="tnd-low">{d.low}{unit}</span>
                <span className="tnd-bar"><i style={{ left: `${left}%`, right: `${right}%` }}><b style={{ left: `${(-left / wide) * 100}%`, width: `${(100 / wide) * 100}%`, background: paint }} /></i>{i === 0 && now !== undefined ? <u style={{ left: `${pos(now)}%` }} /> : null}</span>
                <span className="tnd-high">{d.high}{unit}</span>
              </button>
              <div className="tnd-more" data-on={on ? "" : undefined}><div inert={!on}>
                <div className="tnd-day" role="slider" tabIndex={0} aria-label={`${d.label}, by the hour`} aria-valuemin={0} aria-valuemax={23} aria-valuenow={at} aria-valuetext={`${at}:00, ${Math.round(d.hours[at]!)} degrees`} onPointerMove={read} onPointerDown={read} onPointerLeave={() => setHour(null)} onKeyDown={(e) => { const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: 23 }[e.key]; if (to === undefined) return; e.preventDefault(); setHour(Math.max(0, Math.min(23, to))); }}>
                  <p style={{ left: `${(at / 23) * 100}%`, transform: `translateX(${-(at / 23) * 100}%)` }}>{Math.round(d.hours[at]!)}{unit} at {at}:00</p>
                  <svg viewBox="0 0 100 74" preserveAspectRatio="none" aria-hidden><path d={`${line}V74H0z`} fill={ink} opacity=".14" /><path d={line} fill="none" stroke={ink} strokeWidth="3.500" vectorEffect="non-scaling-stroke" strokeLinecap="round" /></svg>
                  <u style={{ left: `${(at / 23) * 100}%`, top: 34 + y(d.hours[at]!) }} />
                  <div className="tnd-ax" aria-hidden><span>0</span><span>6</span><span>12</span><span>18</span><span>23</span></div>
                </div>
              </div></div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
