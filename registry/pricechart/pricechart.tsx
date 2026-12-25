"use client";

/*
  PriceChart: a price and its line. Move along the line to read any moment, or press and drag to measure between two.
  The figure rolls, the colour tells up from down, and a new period bends the line you already see. React only.
  The idea comes from the chart on Robinhood's stock pages. This is an independent version of it.
*/

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type ChartPoint = { /** When, in words: "10:35" or "4 May". */ label: string; value: number };
export type ChartRange = {
  id: string;
  /** On the button: "1W". */
  label: string;
  /** In full, next to the change: "past week". */
  name: string;
  points: ChartPoint[];
};

export type PriceChartProps = {
  ranges: ChartRange[];
  defaultRange?: string;
  onRangeChange?: (id: string) => void;
  /** What the price is of. */
  title: ReactNode;
  /** Writes a value. */
  format?: (value: number) => string;
  height?: number;
  up?: string;
  down?: string;
  ink?: string;
  paper?: string;
  /** Name of the chart for screen readers. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.prc{color:var(--prc-i);background:var(--prc-p);--prc-c:var(--prc-up);user-select:none;-webkit-user-select:none}
.prc[data-down]{--prc-c:var(--prc-dn)}
.prc-title{margin:0;font-size:18px;font-weight:500}
.prc-fig{display:flex;margin:4px 0 0;font-size:clamp(44px,7vw,76px);line-height:1.1;font-weight:600;letter-spacing:-.045em;font-variant-numeric:tabular-nums}
.prc-ch{display:block;height:1.1em;overflow:hidden}
.prc-reel{display:block;white-space:pre;transition:transform .42s cubic-bezier(.2,.9,.25,1);will-change:transform}
.prc-reel span{display:block;height:1.1em}
.prc-change{margin:6px 0 0;font-size:17px;font-weight:500;color:var(--prc-c);transition:color .2s;font-variant-numeric:tabular-nums}
.prc-change span{color:var(--prc-i);opacity:.66;font-weight:400}
.prc-plot{position:relative;margin-top:22px;cursor:crosshair;touch-action:pan-y;outline:none;-webkit-tap-highlight-color:transparent}
.prc-plot svg{display:block;width:100%;height:100%;overflow:visible}
.prc-plot:focus-visible::after{content:"";position:absolute;inset:0 -10px;border-radius:12px;outline:3px solid var(--prc-i);pointer-events:none}
.prc-line{fill:none;stroke:var(--prc-c);stroke-width:2.500;stroke-linejoin:round;stroke-linecap:round;transition:stroke .2s,opacity .2s}
.prc-rest{opacity:0}
.prc[data-on] .prc-rest{opacity:.3}
.prc-area{fill:var(--prc-c);opacity:0;transition:opacity .2s,fill .2s}
.prc[data-span] .prc-area{opacity:.13}
.prc-hair{position:absolute;top:0;bottom:0;left:0;width:1.500px;margin-left:-.75px;background:var(--prc-i);opacity:0;transition:opacity .15s}
.prc-dot{position:absolute;left:0;top:0;width:12px;height:12px;margin:-6px;border-radius:50%;background:var(--prc-c);box-shadow:0 0 0 3px var(--prc-p);transition:background-color .2s,opacity .15s}
.prc-dot::before{content:"";position:absolute;inset:0;border-radius:50%;background:inherit;animation:prc-live 2.4s cubic-bezier(.2,.6,.3,1) infinite}
.prc[data-on] .prc-dot::before{animation:none;opacity:0}
.prc-from{opacity:0}.prc-from::before{display:none}
.prc[data-on] .prc-hair-b,.prc[data-span] .prc-from,.prc[data-span] .prc-hair-a{opacity:1}
.prc-when{position:absolute;left:0;top:-24px;font-size:14px;line-height:18px;white-space:nowrap;opacity:0;transition:opacity .15s;font-variant-numeric:tabular-nums}
.prc[data-on] .prc-when{opacity:1}
.prc-tabs{position:relative;display:flex;margin-top:18px}
.prc-tabs button{all:unset;box-sizing:border-box;position:relative;flex:0 1 64px;height:44px;text-align:center;font-size:15px;font-weight:600;cursor:pointer;border-radius:22px;transition:color .2s;-webkit-tap-highlight-color:transparent}
.prc-tabs button:hover:not([aria-pressed=true]){color:var(--prc-c)}
.prc-tabs button[aria-pressed=true]{color:var(--prc-p)}
.prc-tabs button:focus-visible{outline:3px solid var(--prc-i);outline-offset:2px}
.prc-tabs i{position:absolute;left:0;top:0;height:44px;border-radius:22px;background:var(--prc-c);transition:transform .45s cubic-bezier(.2,.95,.25,1),width .45s cubic-bezier(.2,.95,.25,1),background-color .2s}
.prc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@keyframes prc-live{0%{transform:none;opacity:.5}70%,100%{transform:scale(3.4);opacity:0}}
@media(prefers-reduced-motion:reduce){.prc *,.prc *::before{transition-duration:.01s!important;animation:none!important}.prc-dot::before{opacity:0}}
`;

const N = 240;
const TEN = "0123456789".split("");
const PAD = 10;

/** A figure whose digits are reels. Counted from the right, so the cents stay the cents. */
function Reels({ text }: { text: string }) {
  const all = [...text];
  return (
    <p className="prc-fig" aria-hidden="true">
      {all.map((c, i) => {
        const digit = c >= "0" && c <= "9";
        return (
          <span key={`${all.length - i}${digit ? "d" : c}`} className="prc-ch">
            {digit ? (
              <span className="prc-reel" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
                {TEN.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            ) : (
              <span style={{ whiteSpace: "pre" }}>{c}</span>
            )}
          </span>
        );
      })}
    </p>
  );
}

const trace = (ys: number[], w: number, h: number) => {
  let d = "";
  for (let i = 0; i < ys.length; i++) d += `${i ? "L" : "M"}${((i / (ys.length - 1)) * w).toFixed(2)} ${(PAD + (1 - ys[i]!) * (h - 2 * PAD)).toFixed(2)}`;
  return d;
};
const at = (ys: number[], x: number) => {
  const p = Math.min(1, Math.max(0, x)) * (ys.length - 1);
  const i = Math.min(ys.length - 2, Math.floor(p));
  return ys[i]! + (ys[i + 1]! - ys[i]!) * (p - i);
};

export function PriceChart({ ranges, defaultRange, onRangeChange, title, format = (v) => v.toFixed(2), height = 260, up = "#00875a", down = "#e0361f", ink = "#0c0c0e", paper = "#ffffff", label = "Price chart", className, style }: PriceChartProps) {
  const uid = useId();
  const [rangeId, setRange] = useState(defaultRange ?? ranges[0]!.id);
  const range = ranges.find((r) => r.id === rangeId) ?? ranges[0]!;
  const pts = range.points;
  const last = pts.length - 1;
  /** The moments being read: null, one, or two. */
  const [pick, setPick] = useState<{ from: number | null; to: number } | null>(null);
  const to = Math.min(last, pick?.to ?? last);
  const from = Math.min(last, pick?.from ?? 0);
  const span = pick?.from != null && from !== to;
  const [first, second] = span && from > to ? [to, from] : [from, to];
  const a = pts[first]!;
  const b = pts[second]!;
  const diff = b.value - a.value;
  const pct = a.value ? (diff / a.value) * 100 : 0;
  const sign = diff < 0 ? "−" : "+";
  const change = `${sign}${format(Math.abs(diff))} (${sign}${Math.abs(pct).toFixed(2)}%)`;
  const when = span ? `${a.label} to ${b.label}` : pick ? b.label : range.name;

  const plot = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const el = useRef<Record<string, SVGElement | HTMLElement | null>>({});
  const real = useMemo(() => {
    const v = pts.map((p) => p.value);
    const lo = Math.min(...v);
    const size = Math.max(...v) - lo || 1;
    return v.map((x) => (x - lo) / size);
  }, [pts]);
  const s = useRef({ w: 0, ys: [] as number[], old: [] as number[], t: 1, a: 0, b: 1, frame: 0, last: 0 });
  const want = useRef({ a: 0, b: 1, real });
  want.current = { a: span ? first / last : 0, b: second / last, real };

  const draw = useCallback(() => {
    const q = s.current;
    if (!q.w) return;
    const line = trace(q.ys, q.w, height);
    const zero = PAD + (1 - q.ys[0]!) * (height - 2 * PAD);
    const { rest, main, area, clip, base, hairA, hairB, dotA, dotB, note } = el.current;
    rest!.setAttribute("d", line);
    main!.setAttribute("d", line);
    area!.setAttribute("d", `${line}L${q.w} ${height}L0 ${height}Z`);
    base!.setAttribute("y1", String(zero));
    base!.setAttribute("y2", String(zero));
    const [x1, x2] = [q.a * q.w, q.b * q.w];
    clip!.setAttribute("x", String(x1 - (q.a < 0.001 ? 4 : 0)));
    clip!.setAttribute("width", String(Math.max(0, x2 - x1) + (q.a < 0.001 ? 4 : 0) + (q.b > 0.999 ? 4 : 0)));
    const y = (x: number) => PAD + (1 - at(q.ys, x)) * (height - 2 * PAD);
    hairA!.style.transform = `translateX(${x1}px)`;
    hairB!.style.transform = `translateX(${x2}px)`;
    dotA!.style.transform = `translate(${x1}px,${y(q.a)}px)`;
    dotB!.style.transform = `translate(${x2}px,${y(q.b)}px)`;
    const wide = (note as HTMLElement).offsetWidth;
    const mid = note!.dataset.span ? (x1 + x2) / 2 : x2;
    note!.style.transform = `translateX(${Math.min(q.w - wide, Math.max(0, mid - wide / 2))}px)`;
  }, [height]);

  const run = useCallback(() => {
    const q = s.current;
    if (q.frame) return;
    q.last = 0;
    const tick = (now: number) => {
      const dt = q.last ? Math.min(0.05, (now - q.last) / 1000) : 1 / 60;
      q.last = now;
      const k = 1 - Math.exp(-dt * 38);
      const goal = want.current;
      q.a += (goal.a - q.a) * k;
      q.b += (goal.b - q.b) * k;
      if (q.t < 1) {
        // The new shape runs through the line from left to right.
        q.t = Math.min(1, q.t + dt / 0.75);
        const next = goal.real;
        q.ys = q.old.map((y, i) => {
          const x = i / (N - 1);
          const p = Math.min(1, Math.max(0, q.t * 1.4 - x * 0.4));
          const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          return y + (at(next, x) - y) * e;
        });
        if (q.t === 1) q.ys = next;
      }
      const still = q.t === 1 && Math.abs(goal.a - q.a) < 0.0004 && Math.abs(goal.b - q.b) < 0.0004;
      if (still) [q.a, q.b] = [goal.a, goal.b];
      draw();
      q.frame = still ? 0 : requestAnimationFrame(tick);
    };
    q.frame = requestAnimationFrame(tick);
  }, [draw]);

  useLayoutEffect(() => {
    const q = s.current;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!q.ys.length || quiet) {
      q.ys = real;
      q.t = 1;
      draw();
    } else if (q.ys !== real) {
      q.old = Array.from({ length: N }, (_, i) => at(q.ys, i / (N - 1)));
      q.t = 0;
      run();
    }
  }, [real, draw, run]);
  useLayoutEffect(() => {
    const q = s.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      [q.a, q.b] = [want.current.a, want.current.b];
      draw();
    } else run();
  }, [first, second, span, draw, run]);

  useLayoutEffect(() => {
    const seat = () => {
      s.current.w = plot.current!.clientWidth;
      const on = tabs.current!.querySelector<HTMLElement>("[aria-pressed=true]");
      const pill = tabs.current!.querySelector<HTMLElement>("i")!;
      if (on) {
        pill.style.width = `${on.offsetWidth}px`;
        pill.style.transform = `translateX(${on.offsetLeft}px)`;
      }
      draw();
    };
    seat();
    const ro = new ResizeObserver(seat);
    ro.observe(plot.current!);
    return () => ro.disconnect();
  }, [rangeId, draw]);
  useEffect(() => {
    const q = s.current;
    return () => {
      cancelAnimationFrame(q.frame);
      q.frame = 0;
    };
  }, []);

  // A mouse reads as it moves and measures while pressed. On a touch screen one finger reads and two measure.
  const down_ = useRef(new Map<number, number>());
  const anchor = useRef<number | null>(null);
  const index = (e: PointerEvent) => {
    const r = plot.current!.getBoundingClientRect();
    return Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * last);
  };
  const press = (e: PointerEvent) => {
    if (e.button) return;
    const i = index(e);
    plot.current!.setPointerCapture(e.pointerId);
    down_.current.set(e.pointerId, i);
    if (e.pointerType === "mouse") anchor.current = i;
    read(e);
  };
  const read = (e: PointerEvent) => {
    const i = index(e);
    if (e.pointerType === "mouse") return setPick({ from: anchor.current, to: i });
    if (!down_.current.has(e.pointerId)) return;
    down_.current.set(e.pointerId, i);
    const [one, two] = [...down_.current.values()];
    setPick(two === undefined ? { from: null, to: one! } : { from: one!, to: two });
  };
  const lift = (e: PointerEvent) => {
    down_.current.delete(e.pointerId);
    anchor.current = null;
    if (e.type === "pointercancel" || (e.pointerType !== "mouse" && !down_.current.size)) setPick(null);
    else if (e.pointerType === "mouse") {
      const r = plot.current!.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      setPick(inside ? { from: null, to: index(e) } : null);
    }
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, PageDown: -Math.ceil(last / 10), PageUp: Math.ceil(last / 10), Home: -last, End: last }[e.key];
    if (e.key === "Escape") return setPick(null);
    if (step === undefined) return;
    e.preventDefault();
    setPick((p) => {
      const was = p?.to ?? last;
      return { from: e.shiftKey ? (p?.from ?? was) : null, to: Math.min(last, Math.max(0, was + step)) };
    });
  };
  const hold = (k: string) => (n: SVGElement | HTMLElement | null) => void (el.current[k] = n);

  return (
    <div className={`prc ${className ?? ""}`} data-on={pick ? "" : undefined} data-span={span ? "" : undefined} data-down={diff < 0 ? "" : undefined} style={{ "--prc-i": ink, "--prc-p": paper, "--prc-up": up, "--prc-dn": down, ...style } as CSSProperties}>
      <style href="aceternal-pricechart" precedence="default">
        {CSS}
      </style>
      <div className="prc-title">{title}</div>
      <Reels text={format(pts[to]!.value)} />
      <p className="prc-change" aria-hidden="true">
        {change} <span>{span ? "between the two" : pick ? `since ${pts[0]!.label}` : range.name}</span>
      </p>
      <p className="prc-sr">{`${format(pts[last]!.value)}, ${change} ${range.name}`}</p>
      <div
        ref={plot}
        className="prc-plot"
        style={{ height, marginTop: 44 }}
        tabIndex={0}
        role="slider"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={to}
        aria-valuetext={`${span ? `${a.label} to ${b.label}, ${change}` : `${pts[to]!.label}, ${format(pts[to]!.value)}, ${change}`}`}
        onPointerDown={press}
        onPointerMove={read}
        onPointerUp={lift}
        onPointerCancel={lift}
        onPointerLeave={(e) => e.pointerType === "mouse" && anchor.current === null && setPick(null)}
        onKeyDown={key}
        onBlur={() => setPick(null)}
      >
        <svg aria-hidden="true">
          <defs>
            <clipPath id={`${uid}c`}>
              <rect ref={hold("clip")} y={-20} height={height + 40} />
            </clipPath>
          </defs>
          <line ref={hold("base")} x1="0" x2="100%" stroke={ink} strokeOpacity=".34" strokeWidth="1.500" strokeDasharray="0.100 7" strokeLinecap="round" />
          <path ref={hold("rest")} className="prc-line prc-rest" />
          <g clipPath={`url(#${uid}c)`}>
            <path ref={hold("area")} className="prc-area" />
            <path ref={hold("main")} className="prc-line" />
          </g>
        </svg>
        <span ref={hold("hairA")} className="prc-hair prc-hair-a" />
        <span ref={hold("hairB")} className="prc-hair prc-hair-b" />
        <span ref={hold("dotA")} className="prc-dot prc-from" />
        <span ref={hold("dotB")} className="prc-dot" />
        <span ref={hold("note")} className="prc-when" data-span={span ? "1" : undefined} aria-hidden="true">
          {when}
        </span>
      </div>
      <div ref={tabs} className="prc-tabs" role="group" aria-label="Period">
        <i aria-hidden="true" />
        {ranges.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={r.id === range.id}
            aria-label={r.name}
            onClick={() => {
              setPick(null);
              setRange(r.id);
              onRangeChange?.(r.id);
            }}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
