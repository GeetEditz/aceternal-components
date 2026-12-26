"use client";

/**
 * BusyTimes: how full a place usually is, hour by hour, with right now beside it. One button finds the quietest hour.
 *
 * The idea comes from popular times on Google Maps. This is an independent version of it.
 */

import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type BusyDay = { id: string; /** Short, such as Mon. */ label: string; name: string; /** 24 values from 0 to 100. Leave it out if it is closed. */ hours?: number[] };

export type BusyTimesProps = {
  days: BusyDay[];
  /** What is happening now. */
  now?: { day: string; hour: number; level: number };
  /** First and last hour to show. */
  from?: number;
  to?: number;
  /** What to say, from the emptiest to the fullest. */
  words?: string[];
  onPick?: (day: string, hour: number) => void;
  live?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.bsy{box-sizing:border-box;width:100%;color:var(--bsy-i);background:var(--bsy-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.bsy *{box-sizing:border-box}
.bsy p,.bsy ul,.bsy ol{margin:0;padding:0;list-style:none}
:where(.bsy) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.bsy :focus-visible{outline:3px solid var(--bsy-i);outline-offset:2px}
.bsy-days{display:flex;position:relative;border-radius:16px;background:color-mix(in srgb,var(--bsy-i) 8%,var(--bsy-p));padding:4px}.bsy-days button{flex:1 1 0;min-width:0;height:44px;border:0;padding:0;background:none;font-weight:600;cursor:pointer;position:relative;z-index:1;border-radius:12px;transition:color .2s}.bsy-days button[aria-selected="true"]{color:var(--bsy-p)}.bsy-days i{position:absolute;left:4px;top:4px;bottom:4px;border-radius:12px;background:var(--bsy-i);transition:transform .38s cubic-bezier(.3,1.25,.4,1)}
.bsy-say{min-height:76px;margin:24px 0 10px;display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.bsy-say b{display:block;font-size:clamp(22px,5.200vw,29px);line-height:1.1;letter-spacing:-.04em;font-weight:650}.bsy-say p{margin-top:5px;opacity:.75}.bsy-best{flex:none;height:46px;padding:0 18px;border:0;border-radius:23px;background:color-mix(in srgb,var(--bsy-a) 13%,var(--bsy-p));color:color-mix(in srgb,var(--bsy-a) 82%,var(--bsy-i))!important;font-weight:650!important;cursor:pointer}
.bsy-bars{position:relative;display:flex;align-items:flex-end;height:190px;border-bottom:2px solid color-mix(in srgb,var(--bsy-i) 22%,var(--bsy-p));touch-action:pan-y;cursor:pointer;border-radius:4px 4px 0 0}
.bsy-b{position:relative;flex:1 1 0;height:100%;display:flex;align-items:flex-end;padding:0 1.500px}.bsy-b i{display:block;width:100%;min-height:3px;border-radius:7px 7px 0 0;background:color-mix(in srgb,var(--bsy-a) 38%,var(--bsy-p));transition:height .55s calc(var(--n)*16ms) cubic-bezier(.3,1.3,.4,1),background-color .18s}.bsy-b[data-on] i{background:var(--bsy-a)}
.bsy-b u{position:absolute;left:1.500px;right:1.500px;bottom:0;border-radius:7px 7px 0 0;background:#e5273a;transition:height .5s}.bsy-b[data-now] i{background:color-mix(in srgb,var(--bsy-a) 24%,var(--bsy-p))}.bsy-b[data-now] u::after{content:"";position:absolute;left:50%;top:-17px;width:9px;height:9px;margin-left:-4.500px;border-radius:50%;background:#e5273a;animation:bsy-p 1.800s infinite}@keyframes bsy-p{0%{box-shadow:0 0 0 0 rgb(229 39 58/.5)}80%,to{box-shadow:0 0 0 10px rgb(229 39 58/0)}}
.bsy-ax{display:flex;margin-top:8px;font-size:15px;font-variant-numeric:tabular-nums}.bsy-ax span{flex:1 1 0;width:0;white-space:nowrap;opacity:.75}
@media (prefers-reduced-motion:reduce){.bsy,.bsy *{transition:none!important;animation:none!important}}
`;

export function BusyTimes({ days, now, from = 6, to = 22, words = ["Nearly empty", "Quiet", "Some people", "Busy", "As full as it gets"], onPick, live = "Right now", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: BusyTimesProps) {
  const [day, setDay] = useState(now?.day ?? (days.find((d) => d.hours) ?? days[0]!).id);
  const [hour, setHour] = useState<number | null>(now?.hour ?? null);
  const k = Math.max(0, days.findIndex((d) => d.id === day)), d = days[k]!;
  const list = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const val = (h: number) => d.hours?.[h] ?? 0;
  const word = (v: number) => words[Math.min(words.length - 1, Math.floor((v / 100) * words.length))]!;
  const isNow = (h: number) => now?.day === d.id && now.hour === h;
  const open = list.filter((h) => val(h) > 0);
  const at = hour !== null && open.includes(hour) ? hour : null;
  const pick = (h: number) => { if (val(h) <= 0) return; setHour(h); if (h !== hour) onPick?.(d.id, h); };
  const best = () => { if (open.length) pick(open.reduce((a, b) => (val(b) < val(a) ? b : a))); };
  const gap = now && at !== null && isNow(at) ? now.level - val(at) : 0;
  const head = !d.hours ? "Closed" : at === null ? "Press an hour" : word(isNow(at) ? now!.level : val(at));
  const under = !d.hours ? `Nobody is here on ${d.name}` : at === null ? `${d.name}, open from ${open[0]} to ${(open.at(-1) ?? 0) + 1}` : isNow(at) ? `${live}, ${Math.abs(gap) < 8 ? "as usual" : gap > 0 ? "fuller than usual" : "quieter than usual"}` : `${d.name} from ${at} to ${at + 1}, usually`;
  const read = (e: PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); pick(list[Math.max(0, Math.min(list.length - 1, Math.floor(((e.clientX - r.left) / r.width) * list.length)))]!); };
  return (
    <div className={`bsy${className ? ` ${className}` : ""}`} style={{ "--bsy-i": ink, "--bsy-p": paper, "--bsy-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-busytimes" precedence="default">{CSS}</style>
      <div className="bsy-days" role="tablist" aria-label="Day" onKeyDown={(e: KeyboardEvent<HTMLElement>) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const n = (k + s + days.length) % days.length; setDay(days[n]!.id); (e.currentTarget.querySelectorAll("button")[n] as HTMLElement).focus(); }}>
        <i aria-hidden style={{ width: `calc((100% - 8px)/${days.length})`, transform: `translateX(${k * 100}%)` }} />
        {days.map((x) => <button key={x.id} type="button" role="tab" aria-selected={x.id === d.id} aria-label={x.name} tabIndex={x.id === d.id ? 0 : -1} onClick={() => setDay(x.id)}>{x.label}</button>)}
      </div>
      <div className="bsy-say"><div role="status"><b>{head}</b><p>{under}</p></div>{d.hours ? <button type="button" className="bsy-best" onClick={best}>Quietest hour</button> : null}</div>
      <div className="bsy-bars" role="slider" tabIndex={0} aria-label="Hour" aria-valuemin={from} aria-valuemax={to} aria-valuenow={at ?? from} aria-valuetext={`${head}. ${under}`} onPointerDown={read} onPointerMove={(e) => { if (e.pointerType === "mouse" || e.buttons) read(e); }} onKeyDown={(e) => { const i = at === null ? -1 : open.indexOf(at), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: open.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const h = open[Math.max(0, Math.min(open.length - 1, n))]; if (h !== undefined) pick(h); }}>
        {list.map((h, i) => <div key={h} className="bsy-b" data-on={at === h ? "" : undefined} data-now={isNow(h) ? "" : undefined} style={{ "--n": i } as CSSProperties}><i style={{ height: `${val(h) * 0.88}%` }} />{isNow(h) ? <u style={{ height: `${now!.level * 0.88}%` }} /> : null}</div>)}
      </div>
      <div className="bsy-ax" aria-hidden>{list.map((h, i) => <span key={h}>{i % 3 === 0 ? h : ""}</span>)}</div>
    </div>
  );
}
