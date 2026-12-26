"use client";

/**
 * YearGrid: a whole year, one square a day. Pull across it to add up any stretch, or press a month.
 *
 * The idea comes from the contribution graph on GitHub. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

export type YearDay = { /** Such as 2026-03-14. */ date: string; value: number };

export type YearGridProps = {
  /** Every day in order, without gaps. */
  days: YearDay[];
  /** What is counted, for one and for several. */
  noun?: [string, string];
  /** 0 when weeks begin on Sunday, 1 for Monday. */
  weekStart?: 0 | 1;
  onSelect?: (range: { from: string; to: string; total: number } | null) => void;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ygd{box-sizing:border-box;width:100%;color:var(--ygd-i);background:var(--ygd-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.ygd *{box-sizing:border-box}
.ygd p,.ygd ul,.ygd ol{margin:0;padding:0;list-style:none}
:where(.ygd) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.ygd :focus-visible{outline:3px solid var(--ygd-i);outline-offset:2px}
.ygd-top{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;min-height:74px;margin-bottom:16px}.ygd-top b{display:block;font-size:clamp(28px,6vw,42px);line-height:1;letter-spacing:-.05em;font-weight:650;font-variant-numeric:tabular-nums}.ygd-top span{display:block;margin-top:7px}
.ygd-top button{flex:none;height:44px;padding:0 17px;border:0;border-radius:22px;background:color-mix(in srgb,var(--ygd-i) 8%,var(--ygd-p));font-weight:600;cursor:pointer}
.ygd-sc{overflow-x:auto;scrollbar-width:none;margin:0 -4px;padding:0 4px 4px}.ygd-sc::-webkit-scrollbar{display:none}
.ygd-in{position:relative;outline-offset:4px!important;border-radius:4px;cursor:crosshair;user-select:none;-webkit-user-select:none}.ygd-in svg{display:block;overflow:visible}
.ygd-in rect{transition:opacity .16s;transform-box:fill-box;transform-origin:center;animation:ygd-in .4s calc(var(--w)*9ms) cubic-bezier(.3,1.5,.4,1) backwards}@keyframes ygd-in{from{transform:scale(0)}}
.ygd-m{position:relative;height:44px}.ygd-m button{position:absolute;top:0;height:44px;padding:0 8px 0 0;border:0;background:none;font-size:15px!important;cursor:pointer;opacity:.78;white-space:nowrap}.ygd-m button:hover,.ygd-m button[aria-pressed="true"]{opacity:1;font-weight:650!important}
.ygd-key{display:flex;align-items:center;gap:5px;font-size:15px;margin-top:12px}.ygd-key i{width:15px;height:15px;border-radius:4px}.ygd-key i:first-of-type{margin-left:5px}.ygd-key i:last-of-type{margin-right:5px}
@media (prefers-reduced-motion:reduce){.ygd,.ygd *{transition:none!important;animation:none!important}}
`;

/** How large the thing is now, in pixels. */
function useSize(ref: RefObject<HTMLElement | null>, first: [number, number]) {
  const [s, set] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set([Math.round(e!.contentRect.width), Math.round(e!.contentRect.height)]));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return s;
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const parse = (s: string) => new Date(`${s}T00:00:00Z`);
const short = (s: string) => { const d = parse(s); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };

export function YearGrid({ days, noun = ["entry", "entries"], weekStart = 1, onSelect, label = "Year", ink = "#111113", paper = "#ffffff", accent = "#0b8f4d", className, style }: YearGridProps) {
  const scroll = useRef<HTMLDivElement>(null), grid = useRef<HTMLDivElement>(null);
  const [w] = useSize(scroll, [900, 0]);
  const [over, setOver] = useState<number | null>(null);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [cur, setCur] = useState(days.length - 1);
  const hand = useRef<{ from: number; far: boolean; was: [number, number] | null } | null>(null);
  const lead = days.length ? (parse(days[0]!.date).getUTCDay() - weekStart + 7) % 7 : 0;
  const weeks = Math.ceil((days.length + lead) / 7);
  const step = Math.max(14, (w + 3) / weeks), gap = Math.max(2.5, step * 0.18), size = step - gap;
  // Four strengths, cut so that each holds about as many days.
  const cuts = useMemo(() => { const v = days.map((d) => d.value).filter((x) => x > 0).sort((a, b) => a - b); return [0.25, 0.5, 0.8].map((q) => v[Math.floor(v.length * q)] ?? Infinity); }, [days]);
  const level = (v: number) => (v <= 0 ? 0 : 1 + cuts.filter((c) => v >= c).length);
  const tone = (l: number) => (l ? `color-mix(in srgb,var(--ygd-a) ${[0, 34, 56, 78, 100][l]}%,var(--ygd-p))` : "color-mix(in srgb,var(--ygd-i) 8%,var(--ygd-p))");
  const months = days.flatMap((d, i) => (i && d.date.slice(0, 7) === days[i - 1]!.date.slice(0, 7) ? [] : [i]));
  useEffect(() => { const s = scroll.current; if (s) s.scrollLeft = s.scrollWidth; }, [step]);
  const total = (a: number, b: number) => days.slice(a, b + 1).reduce((s, d) => s + d.value, 0);
  const say = (v: number) => `${v.toLocaleString("en")} ${v === 1 ? noun[0] : noun[1]}`;
  const choose = (r: [number, number] | null) => { setRange(r); onSelect?.(r && { from: days[r[0]]!.date, to: days[r[1]]!.date, total: total(...r) }); };
  const read = (e: PointerEvent, near = false) => { const r = grid.current!.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / step), y = Math.floor((e.clientY - r.top) / step); if (!near && (y < 0 || y > 6)) return null; const i = Math.max(0, Math.min(weeks - 1, x)) * 7 + Math.max(0, Math.min(6, y)) - lead; return near ? Math.max(0, Math.min(days.length - 1, i)) : days[i] ? i : null; };
  const down = (e: PointerEvent<HTMLElement>) => { const i = read(e); if (e.button || i === null) return; setCur(i); if (e.pointerType !== "mouse") return setOver(i); e.currentTarget.setPointerCapture(e.pointerId); hand.current = { from: i, far: false, was: range }; };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) { if (e.pointerType === "mouse") setOver(read(e)); return; }
    const i = read(e, true)!;
    if (i === h.from && !h.far) return;
    h.far = true;
    setOver(null);
    setRange(i < h.from ? [i, h.from] : [h.from, i]);
  };
  const up = () => { const h = hand.current; hand.current = null; if (!h) return; if (h.far) choose(range); else if (h.was) choose(null); };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape" && range) { e.stopPropagation(); return choose(null); }
    const d = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7, Home: -9999, End: 9999 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    const n = Math.max(0, Math.min(days.length - 1, cur + d));
    if (e.shiftKey) { const a = range ? (range[0] === cur ? range[1] : range[0]) : cur; choose(n < a ? [n, a] : [a, n]); setOver(null); } else { if (range) choose(null); setOver(n); }
    setCur(n);
    const s = scroll.current!, x = Math.floor((n + lead) / 7) * step;
    if (x < s.scrollLeft || x > s.scrollLeft + s.clientWidth - step) s.scrollLeft = x - s.clientWidth / 2;
  };
  const one = over !== null && !range ? days[over] : null, span = range ? range[1] - range[0] + 1 : days.length;
  const big = one ? say(one.value) : say(range ? total(...range) : total(0, days.length - 1));
  const small = one ? `${WEEK[parse(one.date).getUTCDay()]}, ${short(one.date)}` : range ? `${short(days[range[0]]!.date)} to ${short(days[range[1]]!.date)}, ${span} days, about ${(total(...range) / span).toFixed(1)} a day` : `in ${days.length} days`;
  return (
    <div className={`ygd${className ? ` ${className}` : ""}`} style={{ "--ygd-i": ink, "--ygd-p": paper, "--ygd-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-yeargrid" precedence="default">{CSS}</style>
      <div className="ygd-top"><div role="status"><b>{big}</b><span>{small}</span></div>{range ? <button type="button" onClick={() => choose(null)}>Whole year</button> : null}</div>
      <div ref={scroll} className="ygd-sc">
        <div style={{ width: weeks * step - gap }}>
          <div ref={grid} className="ygd-in" role="application" tabIndex={0} aria-label={`${label}. Arrow keys move from day to day, with Shift they select.`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { hand.current = null; }} onPointerLeave={(e) => { if (!hand.current && e.pointerType === "mouse") setOver(null); }} onKeyDown={keys} onBlur={() => setOver(null)}>
            <svg width={weeks * step - gap} height={7 * step - gap} aria-hidden>
              {days.map((d, i) => { const c = Math.floor((i + lead) / 7), r = (i + lead) % 7, hot = over === i && !range; return <rect key={d.date} x={(c * step).toFixed(2)} y={(r * step).toFixed(2)} width={size.toFixed(2)} height={size.toFixed(2)} rx={(size * 0.26).toFixed(2)} opacity={range && (i < range[0] || i > range[1]) ? 0.22 : 1} stroke={hot ? "var(--ygd-i)" : undefined} strokeWidth={hot ? 2.5 : undefined} style={{ fill: tone(level(d.value)), "--w": c } as CSSProperties} />; })}
            </svg>
          </div>
          <div className="ygd-m">{months.map((i, k) => { const x = Math.ceil((i + lead) / 7) * step, end = (months[k + 1] ?? days.length) - 1; if (end - i < 13 && k === 0) return null; const on = range?.[0] === i && range[1] === end; return <button key={i} type="button" aria-pressed={on} style={{ left: x }} onClick={() => choose(on ? null : [i, end])}>{MON[parse(days[i]!.date).getUTCMonth()]}</button>; })}</div>
        </div>
      </div>
      <div className="ygd-key" aria-hidden>Less{[0, 1, 2, 3, 4].map((l) => <i key={l} style={{ background: tone(l) }} />)}More</div>
    </div>
  );
}
