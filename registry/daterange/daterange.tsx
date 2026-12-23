"use client";

/*
  DateRange: a calendar in which the days you choose are one continuous band. It flows from week to week like ink,
  and you can take either end and pull it. Self-contained: React only.
*/

import { useRef, useState, type CSSProperties } from "react";

export type DateRangeProps = {
  /** First and last day, as "2027-03-08". */
  defaultValue?: [string, string];
  /** Month to show first, as "2027-03". Follows `defaultValue` when left out. */
  month?: string;
  onChange?: (from: string, to: string) => void;
  /** Buttons under the calendar: a name, and the two days. */
  presets?: { label: string; value: [string, string] }[];
  /** 1 starts the week on Monday, 0 on Sunday. */
  weekStart?: 0 | 1;
  locale?: string;
  /** Word for the length of the stay, one and many. Leave empty to count nothing. */
  unit?: [string, string];
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const DAY = 86400000;
const num = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);
const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const CSS = `
.drg{width:100%;max-width:364px;box-sizing:border-box;padding:18px;border-radius:24px;font-size:15px;font-variant-numeric:tabular-nums;user-select:none}
.drg button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.drg-grid{position:relative;touch-action:none}
.drg-week{position:relative;display:grid;grid-template-columns:repeat(7,1fr);height:44px}
.drg-band{position:absolute;top:3px;height:38px;border-radius:19px;transition:left .38s cubic-bezier(.3,.9,.25,1),width .38s cubic-bezier(.3,.9,.25,1)}
.drg-day{position:relative;z-index:2;height:44px;border-radius:22px;transition:color .18s}
.drg-day:focus-visible{outline:2px solid currentColor;outline-offset:-5px}
.drg-end{position:absolute;z-index:1;left:0;top:0;width:calc(100%/7);height:44px;pointer-events:none;transition:transform .38s cubic-bezier(.25,1.1,.3,1),opacity .15s}
.drg-end::before{content:"";position:absolute;left:50%;top:3px;width:38px;height:38px;margin-left:-19px;border-radius:19px;background:currentColor;transition:transform .25s cubic-bezier(.2,1.5,.4,1)}
.drg-grid[data-pull=true] .drg-end::before{transform:scale(1.1)}
.drg-grid[data-pull=true] .drg-band,.drg-grid[data-pull=true] .drg-end{transition-duration:.22s}
.drg-nav{width:40px;height:40px;border-radius:20px;display:grid;place-items:center}
.drg-nav:hover{background:var(--drg-soft)}
.drg-nav:focus-visible,.drg-pre:focus-visible{outline:2px solid currentColor;outline-offset:1px}
@keyframes drg-in{from{opacity:0;transform:translateX(var(--drg-from))}}
.drg-page{animation:drg-in .4s cubic-bezier(.2,.8,.2,1)}
.drg-pre{height:36px;padding:0 13px!important;border-radius:18px;font-size:14px!important;transition:background-color .2s}
@media(prefers-reduced-motion:reduce){.drg *,.drg *::before{transition:none!important;animation:none!important}}
`;

export function DateRange({ defaultValue, month, onChange, presets = [], weekStart = 1, locale = "en-GB", unit = ["night", "nights"], ink = "#111113", paper = "#ffffff", className, style }: DateRangeProps) {
  const first = month ?? defaultValue?.[0].slice(0, 7) ?? new Date().toISOString().slice(0, 7);
  const [view, setView] = useState({ y: +first.slice(0, 4), m: +first.slice(5, 7) - 1, from: 0 });
  const [range, setRange] = useState<[number, number] | null>(defaultValue ? [num(defaultValue[0]), num(defaultValue[1])] : null);
  const [pull, setPull] = useState<{ fixed: number; moved: boolean; fresh: boolean } | null>(null);
  const [half, setHalf] = useState(false); // one end is chosen, the other is not
  const grid = useRef<HTMLDivElement>(null);
  const text = (n: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: "UTC" }).format(n * DAY);

  const one = Math.round(Date.UTC(view.y, view.m, 1) / DAY);
  const start = one - ((new Date(one * DAY).getUTCDay() - weekStart + 7) % 7);
  const go = (by: number) => {
    const d = new Date(Date.UTC(view.y, view.m + by, 1));
    setView({ y: d.getUTCFullYear(), m: d.getUTCMonth(), from: by * 28 });
  };
  const show = (n: number) => {
    const d = new Date(n * DAY);
    const by = (d.getUTCFullYear() - view.y) * 12 + d.getUTCMonth() - view.m;
    if (by) go(by);
  };
  const set = (a: number, b: number, final: boolean) => {
    const next: [number, number] = [Math.min(a, b), Math.max(a, b)];
    setRange(next);
    if (final) onChange?.(iso(next[0]), iso(next[1]));
  };
  const under = (e: React.PointerEvent) => {
    const r = grid.current!.getBoundingClientRect();
    const col = Math.min(6, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 7)));
    const row = Math.min(5, Math.max(0, Math.floor((e.clientY - r.top) / 44)));
    return start + row * 7 + col;
  };
  const pick = (n: number) => {
    if (half && range) {
      set(range[0], n, true);
      setHalf(false);
    } else {
      set(n, n, false);
      setHalf(true);
    }
  };
  const down = (e: React.PointerEvent) => {
    if (e.button) return;
    const n = under(e);
    grid.current!.setPointerCapture(e.pointerId);
    // Take one end of the band and the other one stays. Anywhere else a new band starts.
    if (range && !half && range[0] !== range[1] && (n === range[0] || n === range[1])) setPull({ fixed: n === range[0] ? range[1] : range[0], moved: false, fresh: false });
    else setPull({ fixed: n, moved: false, fresh: true });
  };
  const move = (e: React.PointerEvent) => {
    const n = under(e);
    if (pull) {
      if (!pull.moved && n === (pull.fresh ? pull.fixed : range?.[pull.fixed === range?.[0] ? 1 : 0])) return;
      if (!pull.moved) setPull({ ...pull, moved: true });
      if (half) setHalf(false);
      set(pull.fixed, n, false);
    }
  };
  const up = (e: React.PointerEvent) => {
    if (!pull) return;
    if (pull.moved) set(pull.fixed, under(e), true);
    else pick(under(e));
    setPull(null);
  };

  const [a, b] = range ?? [0, -1];
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const end = (n: number) => {
    const i = n - start;
    const seen = !!range && i >= 0 && i < 42;
    const c = Math.min(41, Math.max(0, i));
    return <span aria-hidden className="drg-end" style={{ color: ink, transform: `translate(${(c % 7) * 100}%, ${Math.floor(c / 7) * 44}px)`, opacity: seen ? 1 : 0 }} />;
  };
  const same = range && text(a, { month: "long", year: "numeric" }) === text(b, { month: "long", year: "numeric" });
  const summary = !range ? "Choose your dates" : half || a === b ? text(a, { day: "numeric", month: "long" }) : same ? `${text(a, { day: "numeric" })} to ${text(b, { day: "numeric", month: "long" })}` : `${text(a, { day: "numeric", month: "short" })} to ${text(b, { day: "numeric", month: "short" })}`;
  const focus = (n: number) => {
    show(n);
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${n}"]`)?.focus());
  };
  const arrow = (label: string, by: number, d: string) => (
    <button type="button" className="drg-nav" aria-label={label} onClick={() => go(by)}>
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
    </button>
  );
  const tab = range && a >= start && a < start + 42 ? a : one;

  return (
    <div className={`drg ${className ?? ""}`} style={{ "--drg-soft": soft(6), background: paper, color: ink, border: `1px solid ${soft(11)}`, ...style } as CSSProperties}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <strong aria-live="polite" style={{ paddingLeft: 12, fontSize: 17, fontWeight: 600, letterSpacing: "-0.01em" }}>{text(one, { month: "long", year: "numeric" })}</strong>
        <span style={{ display: "flex" }}>
          {arrow("Previous month", -1, "M11 4L6 9l5 5")}
          {arrow("Next month", 1, "M7 4l5 5-5 5")}
        </span>
      </div>
      <div aria-hidden style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", height: 34, alignItems: "center", textAlign: "center", fontSize: 13, color: soft(62) }}>
        {Array.from({ length: 7 }, (_, i) => <span key={i}>{text(start + i, { weekday: "short" }).slice(0, 2)}</span>)}
      </div>
      <div ref={grid} className="drg-grid" data-pull={!!pull?.moved} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setPull(null)}>
        <div key={one} className="drg-page" style={{ "--drg-from": `${view.from}px` } as CSSProperties}>
          {Array.from({ length: 6 }, (_, w) => {
            const s = start + w * 7;
            const [l, r] = [Math.max(a, s), Math.min(b, s + 6)];
            const on = !!range && l <= r;
            // A week that is not part of it keeps an empty band on the side where the ink will arrive.
            const left = on ? l - s : a > s ? 7 : 0;
            const wait = Math.abs(w - Math.floor((Math.max(a, start) - start) / 7)) * (pull?.moved ? 0 : 45);
            return (
              <div key={w} className="drg-week">
                <span aria-hidden className="drg-band" style={{ left: `calc(${(left / 7) * 100}% + 3px)`, width: on ? `calc(${((r - l + 1) / 7) * 100}% - 6px)` : 0, background: soft(9), transitionDelay: `${wait}ms` }} />
                {Array.from({ length: 7 }, (_, d) => {
                  const n = s + d;
                  const out = new Date(n * DAY).getUTCMonth() !== view.m;
                  const tip = !!range && (n === a || n === b);
                  return (
                    <button
                      key={d}
                      type="button"
                      data-day={n}
                      className="drg-day"
                      tabIndex={n === tab ? 0 : -1}
                      aria-pressed={!!range && n >= a && n <= b}
                      aria-label={text(n, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                      onKeyDown={(e) => {
                        const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
                        if (by) focus(n + by);
                        else if (e.key === "Enter" || e.key === " ") pick(n);
                        else return;
                        e.preventDefault();
                      }}
                      style={{ color: tip ? paper : out ? soft(45) : undefined, fontWeight: tip ? 600 : 400, zIndex: 3 }}
                    >
                      {new Date(n * DAY).getUTCDate()}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
        {range ? end(a) : null}
        {range ? end(b) : null}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, margin: "10px 0 0", padding: "14px 12px 0", borderTop: `1px solid ${soft(9)}` }} aria-live="polite">
        <strong style={{ fontWeight: 600 }}>{summary}</strong>
        {range && b > a && unit[0] ? <span style={{ color: soft(66) }}>{b - a} {b - a === 1 ? unit[0] : unit[1]}</span> : null}
      </div>
      {presets.length ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
          {presets.map((p) => {
            const [x, y] = [num(p.value[0]), num(p.value[1])];
            return (
              <button key={p.label} type="button" className="drg-pre" onClick={() => (show(x), setHalf(false), set(x, y, true))} style={{ background: soft(range && x === a && y === b ? 14 : 5) }}>
                {p.label}
              </button>
            );
          })}
        </div>
      ) : null}
      <style href="aceternal-daterange" precedence="default">{CSS}</style>
    </div>
  );
}
