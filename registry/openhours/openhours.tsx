"use client";

/*
  OpenHours: a week of opening hours that you draw. Pull across a day to open it, pull an end to change it, push two
  blocks together and they become one, or drop one day onto the whole week. Self-contained: React only.
*/

import { useRef, useState, type CSSProperties } from "react";

export type Hours = [number, number][];

export type OpenHoursProps = {
  /** Seven days from Monday, each a list of [from, to] in hours. 13.5 is half past one. */
  defaultValue?: Hours[];
  onChange?: (week: Hours[]) => void;
  /** First and last hour on the line. */
  range?: [number, number];
  days?: string[];
  color?: string;
  colorInk?: string;
  hour12?: boolean;
  closedLabel?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

type Block = { id: number; a: number; b: number; wait?: number };
type Hand = { day: number; id: number; mode: "a" | "b" | "all"; at: number; a: number; b: number; fixed: number; fresh: boolean; moved: boolean };
const EASE = "cubic-bezier(.25,1.2,.35,1)";
const CSS = `
.oph{width:100%;container-type:inline-size;font-variant-numeric:tabular-nums;user-select:none}
.oph-day{position:relative;display:grid;grid-template-columns:104px 1fr 44px;align-items:center;gap:6px 14px;min-height:58px}
.oph-line{position:relative;height:42px;border-radius:13px;cursor:crosshair;touch-action:pan-y}
.oph-block{position:absolute;top:0;bottom:0;border-radius:13px;cursor:grab;touch-action:none;transition:left .34s ${EASE},width .34s ${EASE},opacity .2s,scale .3s ${EASE},translate .3s ${EASE}}
.oph-block[data-held=true]{cursor:grabbing;transition:opacity .2s,scale .3s ${EASE}}
@keyframes oph-in{from{scale:.6 .2;opacity:0}}
.oph-block{animation:oph-in .42s ${EASE} backwards}
.oph-text{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;white-space:nowrap;container-type:inline-size;font-size:14px;font-weight:550;pointer-events:none}
.oph-text>span{display:none}
@container (min-width:112px){.oph-text>span{display:inline}}
.oph-end{position:absolute;top:0;bottom:0;width:22px;border:0;padding:0;background:none;color:inherit;cursor:ew-resize;touch-action:none}
.oph-end::after{content:"";position:absolute;top:13px;bottom:13px;width:3px;border-radius:2px;background:currentColor;opacity:.55;transition:opacity .2s,scale .2s}
.oph-end:first-child{left:-4px}.oph-end:first-child::after{left:10px}
.oph-end:last-child{right:-4px}.oph-end:last-child::after{right:10px}
.oph-end:hover::after{opacity:1;scale:1 1.4}
.oph-end:focus-visible{outline:2px solid var(--oph-ink);outline-offset:-1px;border-radius:9px}
.oph-copy{width:44px;height:44px;border:0;border-radius:12px;background:none;color:inherit;display:grid;place-items:center;cursor:pointer;opacity:.6;transition:opacity .2s,background-color .2s}
.oph-copy:hover{opacity:1;background:var(--oph-soft)}
.oph-copy:focus-visible{outline:2px solid currentColor;outline-offset:-2px;opacity:1}
@container (max-width:560px){.oph-day{grid-template-columns:1fr auto;padding:8px 0}.oph-line{grid-column:1/-1;grid-row:2}.oph-scale{grid-template-columns:1fr!important}.oph-scale>:is(:first-child,:last-child){display:none}}
@media(prefers-reduced-motion:reduce){.oph *,.oph *::after{transition:none!important;animation:none!important}}
`;
const NINE: Hours = [[9, 17]];
let last = 0;

export function OpenHours({ defaultValue = [NINE, NINE, NINE, NINE, NINE, [], []], onChange, range = [6, 24], days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], color = "#1d3bff", colorInk = "#ffffff", hour12 = false, closedLabel = "Closed", ink = "#111113", paper = "#ffffff", className, style }: OpenHoursProps) {
  const lines = useRef<(HTMLDivElement | null)[]>([]);
  // Counted in quarters of an hour.
  const [lo, hi] = [range[0] * 4, range[1] * 4];
  const [week, setWeek] = useState<Block[][]>(() => days.map((_, d) => (defaultValue[d] ?? []).map(([a, b], i) => ({ id: -(d * 50 + i + 1), a: a * 4, b: b * 4 }))));
  const [hand, setHand] = useState<Hand | null>(null);
  const [off, setOff] = useState(0);
  const [said, setSaid] = useState("");

  const clock = (q: number) => {
    const [h, m] = [Math.floor(q / 4) % 24, (q % 4) * 15];
    const mm = String(m).padStart(2, "0");
    return hour12 ? `${h % 12 || 12}${m ? `:${mm}` : ""} ${h < 12 ? "am" : "pm"}` : `${String(h).padStart(2, "0")}:${mm}`;
  };
  const tidy = (list: Block[]) => {
    const out: Block[] = [];
    for (const b of [...list].sort((x, y) => x.a - y.a)) {
      const p = out[out.length - 1];
      if (p && b.a <= p.b) out[out.length - 1] = { ...p, b: Math.max(p.b, b.b) };
      else out.push(b);
    }
    return out;
  };
  const save = (next: Block[][]) => {
    setWeek(next);
    onChange?.(next.map((l) => l.map((b) => [b.a / 4, b.b / 4])));
  };
  const swap = (d: number, f: (l: Block[]) => Block[]) => week.map((l, i) => (i === d ? f(l) : l));
  const quarter = (d: number, x: number, step = 2) => {
    const r = lines.current[d]!.getBoundingClientRect();
    return Math.max(lo, Math.min(hi, Math.round((lo + ((x - r.left) / r.width) * (hi - lo)) / step) * step));
  };
  const down = (e: React.PointerEvent, d: number, b?: Block, mode: Hand["mode"] = "all") => {
    if (e.button) return;
    e.stopPropagation();
    lines.current[d]!.setPointerCapture(e.pointerId);
    const at = quarter(d, e.clientX);
    if (b) return setHand({ day: d, id: b.id, mode, at, a: b.a, b: b.b, fixed: mode === "a" ? b.b : b.a, fresh: false, moved: false });
    const id = ++last;
    const a = Math.min(at, hi - 2);
    setHand({ day: d, id, mode: "b", at, a, b: a + 2, fixed: a, fresh: true, moved: false });
    setWeek(swap(d, (l) => [...l, { id, a, b: a + 2 }]));
  };
  const move = (e: React.PointerEvent) => {
    if (!hand) return;
    const r = lines.current[hand.day]!.getBoundingClientRect();
    const at = quarter(hand.day, e.clientX);
    const away = hand.mode === "all" ? e.clientY - (r.top + r.height / 2) : 0;
    setOff(Math.abs(away) > 46 ? away : 0);
    if (at !== hand.at && !hand.moved) setHand({ ...hand, moved: true });
    let [a, b] = [hand.a, hand.b];
    if (hand.mode === "all") {
      const by = Math.max(lo - a, Math.min(hi - b, at - hand.at));
      [a, b] = [a + by, b + by];
    } else {
      a = Math.min(hand.fixed, at);
      b = Math.max(hand.fixed, at);
      if (b - a < 2) {
        if (hand.fixed + 2 <= hi) b = a + 2;
        else a = b - 2;
      }
    }
    setWeek(swap(hand.day, (l) => l.map((x) => (x.id === hand.id ? { ...x, a, b } : x))));
  };
  const up = () => {
    if (!hand) return;
    save(
      swap(hand.day, (l) => {
        // Pulled off its line: gone.
        if (off) return l.filter((x) => x.id !== hand.id);
        // Only pressed: four hours is a good start.
        return tidy(hand.fresh && !hand.moved ? l.map((x) => (x.id === hand.id ? { ...x, b: Math.min(hi, x.a + 16) } : x)) : l);
      }),
    );
    setHand(null);
    setOff(0);
  };
  const copy = (d: number) => {
    save(week.map((l, i) => (i === d ? l : week[d]!.map((b) => ({ id: ++last, a: b.a, b: b.b, wait: Math.abs(i - d) * 55 })))));
    setSaid(`${days[d]} copied to every day`);
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const pos = (q: number) => ((q - lo) / (hi - lo)) * 100;
  const marks = Array.from({ length: Math.floor((hi - lo) / 12) + 1 }, (_, i) => lo + i * 12);

  return (
    <div className={`oph ${className ?? ""}`} style={{ color: ink, "--oph-ink": ink, "--oph-soft": soft(7), ...style } as CSSProperties}>
      <div className="oph-day oph-scale" aria-hidden style={{ minHeight: 28, fontSize: 13, color: soft(62) }}>
        <span />
        <span style={{ position: "relative", height: 18 }}>
          {marks.map((q) => <span key={q} style={{ position: "absolute", left: `${pos(q)}%`, transform: `translateX(${q === lo ? 0 : q === hi ? -100 : -50}%)` }}>{hour12 ? clock(q).replace(" ", "") : (q / 4) % 24}</span>)}
        </span>
        <span />
      </div>
      {days.map((name, d) => {
        const list = week[d]!;
        const sum = list.reduce((s, b) => s + b.b - b.a, 0) / 4;
        return (
          <div key={name} className="oph-day" role="group" aria-label={name} style={{ zIndex: hand?.day === d ? 2 : undefined }}>
            <span style={{ fontSize: 16 }}>
              <span style={{ display: "block", fontWeight: 550 }}>{name}</span>
              <span style={{ fontSize: 14, color: soft(64) }}>{sum ? `${sum} h` : closedLabel}</span>
            </span>
            <div
              ref={(n) => void (lines.current[d] = n)}
              className="oph-line"
              onPointerDown={(e) => down(e, d)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              style={{ background: `repeating-linear-gradient(90deg, ${soft(13)} 0 1px, transparent 1px ${(4 / (hi - lo)) * 100}%), ${soft(6)}` }}
            >
              {list.map((b) => {
                const on = hand?.id === b.id;
                const wide = ((b.b - b.a) / (hi - lo)) * 100;
                const end = (side: "a" | "b") => (
                  <button
                    type="button"
                    role="slider"
                    className="oph-end"
                    aria-label={`${name}, ${side === "a" ? "opens" : "closes"}`}
                    aria-valuemin={range[0]}
                    aria-valuemax={range[1]}
                    aria-valuenow={b[side] / 4}
                    aria-valuetext={clock(b[side])}
                    onPointerDown={(e) => down(e, d, b, side)}
                    onKeyDown={(e) => {
                      if (e.key === "Delete" || e.key === "Backspace") {
                        e.preventDefault();
                        return save(swap(d, (l) => l.filter((x) => x.id !== b.id)));
                      }
                      const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
                      if (!by) return;
                      e.preventDefault();
                      const v = side === "a" ? Math.max(lo, Math.min(b.b - 2, b.a + by)) : Math.min(hi, Math.max(b.a + 2, b.b + by));
                      save(swap(d, (l) => tidy(l.map((x) => (x.id === b.id ? { ...x, [side]: v } : x)))));
                    }}
                  />
                );
                return (
                  <div key={b.id} className="oph-block" data-held={on} onPointerDown={(e) => down(e, d, b)} style={{ left: `${pos(b.a)}%`, width: `${wide}%`, background: color, color: colorInk, zIndex: on ? 3 : 1, animationDelay: `${b.wait ?? 0}ms`, ...(on && off ? { translate: `0 ${off}px`, scale: 0.92, background: ink, color: paper } : null) }}>
                    {end("a")}
                    <span className="oph-text"><span>{on && off ? "Remove" : `${clock(b.a)} – ${clock(b.b)}`}</span></span>
                    {end("b")}
                  </div>
                );
              })}
            </div>
            <button type="button" className="oph-copy" aria-label={`Copy ${name} to every day`} title="Copy to every day" onClick={() => copy(d)}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round" aria-hidden><rect x="6.500" y="6.500" width="9" height="9" rx="2.200" /><path d="M11.500 3.500a1 1 0 0 0-1-1h-6a2 2 0 0 0-2 2v6a1 1 0 0 0 1 1" strokeLinecap="round" /></svg>
            </button>
          </div>
        );
      })}
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{said}</span>
      <style href="aceternal-openhours" precedence="default">{CSS}</style>
    </div>
  );
}
