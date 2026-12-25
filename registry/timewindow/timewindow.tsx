"use client";

/**
 * TimeWindow: when something may run, as a block on a ruler of time. Drag the block or either end. A thin line shows now.
 *
 * The idea comes from Run Window by affectUI. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type TimeWindowProps = {
  /** Minutes after midnight. */
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (v: [number, number]) => void;
  from?: number;
  to?: number;
  now?: number;
  /** Minutes it jumps by. */
  step?: number;
  shortest?: number;
  name?: string;
  title?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.twn{box-sizing:border-box;width:100%;color:var(--twn-i);background:var(--twn-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.twn *{box-sizing:border-box}
.twn p,.twn ul,.twn ol{margin:0;padding:0;list-style:none}
:where(.twn) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.twn :focus-visible{outline:3px solid var(--twn-i);outline-offset:2px}
.twn-top{display:flex;align-items:flex-end;justify-content:space-between;gap:14px}.twn-top b{font-size:clamp(34px,7vw,56px);font-weight:650;letter-spacing:-.05em;line-height:1;font-variant-numeric:tabular-nums}.twn-top span{text-align:right}
.twn-map{position:relative;height:96px;margin:26px 0 8px;border-radius:24px;background:color-mix(in srgb,var(--twn-i) 6%,var(--twn-p));touch-action:pan-y;user-select:none;-webkit-user-select:none}
.twn-map>u{position:absolute;bottom:0;width:2px;height:14px;margin-left:-1px;background:var(--twn-i);opacity:.22}.twn-map>u[data-hour]{height:26px;opacity:.4}
.twn-block{position:absolute;top:8px;bottom:8px;border-radius:18px;background:var(--twn-a);color:#fff;transition:left .35s cubic-bezier(.3,1.5,.4,1),width .35s cubic-bezier(.3,1.5,.4,1)}
.twn[data-drag] .twn-block{transition-duration:.12s;transition-timing-function:ease-out}
.twn-block>span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:650;border-radius:18px;cursor:grab;overflow:hidden;white-space:nowrap}.twn[data-drag] .twn-block>span{cursor:grabbing}
.twn-block>i{position:absolute;top:0;bottom:0;width:44px;cursor:ew-resize;z-index:1;border-radius:18px}.twn-block>i::after{content:"";position:absolute;top:50%;left:50%;width:5px;height:30px;margin:-15px 0 0 -2.5px;border-radius:3px;background:#fff}
.twn-now{position:absolute;top:-10px;bottom:-4px;width:3px;margin-left:-1.5px;border-radius:2px;background:var(--twn-i);pointer-events:none}
.twn-hours{position:relative;height:24px;font-size:15px;font-variant-numeric:tabular-nums}.twn-hours span{position:absolute;transform:translateX(-50%)}.twn-hours span:first-child{transform:none}.twn-hours span:last-child{transform:translateX(-100%)}
@media (prefers-reduced-motion:reduce){.twn,.twn *{transition:none!important;animation:none!important}}
`;

const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const long = (m: number) => `${m >= 60 ? `${Math.floor(m / 60)} h ` : ""}${m % 60 ? `${m % 60} min` : ""}`.trim();
export function TimeWindow({ value, defaultValue = [540, 660], onChange, from = 480, to = 960, now, step = 15, shortest = 30, name = "Runs here", title = "Allowed time", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: TimeWindowProps) {
  const [own, setOwn] = useState(defaultValue);
  const [drag, setDrag] = useState(false);
  const map = useRef<HTMLDivElement>(null);
  const hold = useRef<{ part: number; x: number; v: [number, number] } | null>(null);
  const v = value ?? own;
  const pct = (m: number) => ((m - from) / (to - from)) * 100;
  const move = (part: number, base: [number, number], by: number) => {
    const d = Math.round(by / step) * step;
    let [a, b] = base;
    if (part === 0) a = Math.min(b - shortest, Math.max(from, a + d));
    else if (part === 1) b = Math.max(a + shortest, Math.min(to, b + d));
    else {
      const k = Math.min(to - b, Math.max(from - a, d));
      [a, b] = [a + k, b + k];
    }
    if (a === v[0] && b === v[1]) return;
    setOwn([a, b]);
    onChange?.([a, b]);
  };
  const grip = (part: number, text: string) => ({
    role: "slider",
    tabIndex: 0,
    "aria-label": text,
    "aria-valuemin": from,
    "aria-valuemax": to,
    "aria-valuenow": part === 1 ? v[1] : v[0],
    "aria-valuetext": part === 2 ? `${clock(v[0])} to ${clock(v[1])}` : clock(v[part]!),
    onKeyDown: (e: KeyboardEvent) => {
      const d = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -60, PageUp: 60 }[e.key];
      if (!d) return;
      e.preventDefault();
      move(part, v, d);
    },
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      hold.current = { part, x: e.clientX, v };
      setDrag(true);
    },
    onPointerMove: (e: PointerEvent) => {
      const h = hold.current;
      if (h) move(h.part, h.v, ((e.clientX - h.x) / map.current!.clientWidth) * (to - from));
    },
    onPointerUp: () => { hold.current = null; setDrag(false); },
    onPointerCancel: () => { hold.current = null; setDrag(false); },
  });
  const marks = Array.from({ length: Math.floor((to - from) / 30) - 1 }, (_, i) => from + (i + 1) * 30);
  const hours = Array.from({ length: 5 }, (_, i) => from + ((to - from) / 4) * i);
  const inside = now !== undefined && now >= v[0] && now < v[1];
  return (
    <section aria-label={title} data-drag={drag ? "" : undefined} className={`twn${className ? ` ${className}` : ""}`} style={{ "--twn-i": ink, "--twn-p": paper, "--twn-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-timewindow" precedence="default">{CSS}</style>
      <div className="twn-top"><b>{clock(v[0])} to {clock(v[1])}</b><span>{now === undefined ? long(v[1] - v[0]) : inside ? `Running, ${long(v[1] - now)} left` : now < v[0] ? `Starts in ${long(v[0] - now)}` : "Over for today"}</span></div>
      <div ref={map} className="twn-map">
        {marks.map((m) => <u key={m} data-hour={m % 60 ? undefined : ""} style={{ left: `${pct(m)}%` }} />)}
        <div className="twn-block" style={{ left: `${pct(v[0])}%`, width: `${pct(v[1]) - pct(v[0])}%` }}>
          <i {...grip(0, "Start")} style={{ left: v[1] - v[0] < 60 ? -22 : 0 }} /><span {...grip(2, "Move both")}>{pct(v[1]) - pct(v[0]) > 32 ? name : null}</span><i {...grip(1, "End")} style={{ right: v[1] - v[0] < 60 ? -22 : 0 }} />
        </div>
        {now === undefined ? null : <span className="twn-now" style={{ left: `${pct(now)}%` }} />}
      </div>
      <div className="twn-hours" aria-hidden>{hours.map((h) => <span key={h} style={{ left: `${pct(h)}%` }}>{clock(h)}</span>)}</div>
    </section>
  );
}
