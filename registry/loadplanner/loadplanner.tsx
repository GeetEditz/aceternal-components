"use client";

/**
 * LoadPlanner: when should everything run? Drag a run along the day and see the load rise and fall. One button spreads it out until it stays below the limit.
 *
 * The idea comes from Rate Limit Planner by affectUI. This is an independent version of it.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from "react";

export type PlannedRun = { id: string; label: string; color: string; /** Hour it starts. */ start: number; hours: number; load: number };
export type LoadPlannerProps = {
  runs: PlannedRun[];
  limit: number;
  from?: number;
  to?: number;
  unit?: string;
  words?: { spread: string; over: string; fine: string };
  onChange?: (runs: PlannedRun[]) => void;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ldp{box-sizing:border-box;width:100%;color:var(--ldp-i);background:var(--ldp-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.ldp *{box-sizing:border-box}
.ldp p,.ldp ul,.ldp ol{margin:0;padding:0;list-style:none}
:where(.ldp) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.ldp :focus-visible{outline:3px solid var(--ldp-i);outline-offset:2px}
.ldp-top{display:flex;align-items:flex-end;gap:12px;margin-bottom:12px;line-height:1.2}.ldp-top p b{display:block;font-size:clamp(38px,7vw,58px);font-weight:650;letter-spacing:-.055em;line-height:1;font-variant-numeric:tabular-nums}.ldp-top button{margin-left:auto}
.ldp-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--ldp-i) 8%,transparent)}
.ldp-btn{background:var(--ldp-i);color:var(--ldp-p)}.ldp-btn:disabled{opacity:.32;cursor:default}
.ldp svg{display:block;width:100%;overflow:visible}.ldp svg text{font-size:15px;font-weight:650;fill:#c42d0c}
.ldp-hours{position:relative;height:28px;font-size:15px;font-variant-numeric:tabular-nums}.ldp-hours span{position:absolute;transform:translateX(-50%)}.ldp-hours span:first-child{transform:none}.ldp-hours span:last-child{transform:translateX(-100%)}
.ldp-row{position:relative;height:52px;margin-bottom:5px;border-radius:15px;background:color-mix(in srgb,var(--ldp-i) 6%,var(--ldp-p))}
.ldp-row div{position:absolute;top:4px;bottom:4px;border-radius:12px;color:#fff;font-weight:650;display:flex;align-items:center;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;transition:left .55s cubic-bezier(.3,1.25,.35,1)}.ldp-row div[data-drag]{transition-duration:.1s;cursor:grabbing}
.ldp-row div span{position:absolute;left:13px;white-space:nowrap}.ldp-row div[data-out] span{left:calc(100% + 10px);color:var(--ldp-i)}.ldp-row div[data-out=l] span{left:auto;right:calc(100% + 10px)}
@media (prefers-reduced-motion:reduce){.ldp,.ldp *{transition:none!important;animation:none!important}}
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

const at = (runs: PlannedRun[], h: number) => runs.reduce((a, r) => a + (h >= r.start && h < r.start + r.hours ? r.load : 0), 0);
const hour = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;
export function LoadPlanner({ runs: given, limit, from = 6, to = 24, unit = "k a minute", words = { spread: "Spread out", over: "Over the limit at", fine: "Below the limit all day" }, onChange, label = "Load over the day", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: LoadPlannerProps) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [runs, setRuns] = useState(given);
  const [drag, setDrag] = useState<string | null>(null);
  const hold = useRef<{ x: number; start: number } | null>(null);
  const change = (next: PlannedRun[]) => {
    setRuns(next);
    onChange?.(next);
  };
  const slots = Array.from({ length: (to - from) * 2 }, (_, i) => from + i / 2);
  const loads = slots.map((h) => at(runs, h));
  const peak = Math.max(...loads);
  const when = slots[loads.indexOf(peak)]!;
  const top = Math.max(limit, given.reduce((a, r) => a + r.load, 0) * 0.8, peak) * 1.1;
  const y = (v: number) => 126 - (v / top) * 120;
  const x = (h: number) => ((h - from) / (to - from)) * w;
  // Steps with soft corners, drawn half an hour at a time.
  const curve = loads.map((v, i) => (i ? `C${x(slots[i]!) - 5} ${y(loads[i - 1]!)} ${x(slots[i]!) - 5} ${y(v)} ${x(slots[i]!) + 1} ${y(v)}H${x(slots[i]! + 0.5) - 7}` : `M0 ${y(v)}H${x(from + 0.5) - 7}`)).join("") + `H${w}`;
  const move = (r: PlannedRun, start: number) => {
    const s = Math.min(to - r.hours, Math.max(from, Math.round(start * 2) / 2));
    if (s !== r.start) change(runs.map((q) => (q.id === r.id ? { ...q, start: s } : q)));
  };
  const spread = () => {
    // The largest first. Each goes where the load is lowest, as near to its old time as it can.
    const placed: PlannedRun[] = [];
    [...runs].sort((a, b) => b.load * b.hours - a.load * a.hours).forEach((r) => {
      const best = slots.filter((h) => h + r.hours <= to).map((h) => {
        const high = Math.max(...slots.filter((q) => q >= h && q < h + r.hours).map((q) => at(placed, q))) + r.load;
        return { h, bad: Math.max(0, high - limit) * 1000 + Math.abs(h - r.start) };
      }).reduce((a, b) => (b.bad < a.bad ? b : a));
      placed.push({ ...r, start: best.h });
    });
    change(runs.map((r) => placed.find((p) => p.id === r.id)!));
  };
  return (
    <section ref={root} aria-label={label} className={`ldp${className ? ` ${className}` : ""}`} style={{ "--ldp-i": ink, "--ldp-p": paper, "--ldp-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-loadplanner" precedence="default">{CSS}</style>
      <div className="ldp-top"><p><b style={{ color: peak > limit ? "#d8330f" : undefined }}>{peak}</b>{unit} at most</p><button type="button" className="ldp-btn" disabled={peak <= limit} onClick={spread}>{words.spread}</button></div>
      <svg height="130" aria-hidden>
        <clipPath id={id + "a"}><rect y={y(limit)} width={w} height="200" /></clipPath><clipPath id={id + "b"}><rect y="-40" width={w} height={y(limit) + 40} /></clipPath>
        <path d={`${curve}V126H0Z`} fill={accent} clipPath={`url(#${id}a)`} /><path d={`${curve}V126H0Z`} fill="#e0370f" clipPath={`url(#${id}b)`} />
        <path d={`M0 ${y(limit)}H${w}`} stroke="#d8330f" strokeWidth="2.5" strokeDasharray="1 8" strokeLinecap="round" /><text x="0" y={y(limit) - 9}>{limit} limit</text>
      </svg>
      <div className="ldp-hours" aria-hidden>{[0, 1, 2, 3, 4, 5, 6].filter((i) => w > 560 || i % 2 === 0).map((i) => <span key={i} style={{ left: `${(i / 6) * 100}%` }}>{hour(from + ((to - from) / 6) * i)}</span>)}</div>
      {runs.map((r) => {
        const long = x(from + r.hours);
        const fits = long > r.label.length * 8.6 + 26;
        return <div key={r.id} className="ldp-row"><div role="slider" tabIndex={0} aria-label={r.label} aria-valuemin={from} aria-valuemax={to - r.hours} aria-valuenow={r.start} aria-valuetext={`${hour(r.start)} to ${hour(r.start + r.hours)}`} data-drag={drag === r.id ? "" : undefined} data-out={fits ? undefined : x(r.start) + long + r.label.length * 9 + 14 > w ? "l" : "r"} style={{ left: x(r.start), width: long, background: r.color }}
          onKeyDown={(e) => { const d = { ArrowLeft: -0.5, ArrowDown: -0.5, ArrowRight: 0.5, ArrowUp: 0.5 }[e.key]; if (d) { e.preventDefault(); move(r, r.start + d); } }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); hold.current = { x: e.clientX, start: r.start }; setDrag(r.id); }}
          onPointerMove={(e) => { if (hold.current) move(r, hold.current.start + ((e.clientX - hold.current.x) / w) * (to - from)); }}
          onPointerUp={() => { hold.current = null; setDrag(null); }} onPointerCancel={() => { hold.current = null; setDrag(null); }}><span>{r.label}</span></div></div>;
      })}
      <p role="status" style={{ marginTop: 12, fontWeight: 600 }}>{peak > limit ? `${words.over} ${hour(when)}` : words.fine}</p>
    </section>
  );
}
