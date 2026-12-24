"use client";

/*
  PriceRange: from and to, on top of what there really is. The bars are your own prices; they rise where you pull, and
  the two amounts become one when they meet. Self-contained: React only.
*/

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type PriceRangeProps = {
  /** The price of every item. */
  prices: number[];
  defaultValue?: [number, number];
  onChange?: (range: [number, number], count: number) => void;
  /** Smallest step of a handle. */
  step?: number;
  bars?: number;
  format?: (n: number) => string;
  /** What the items are called: one and many. */
  words?: [string, string];
  label?: string;
  height?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.15,.3,1)";
const CSS = `
.prr{width:100%;font-size:16px;line-height:1.35;user-select:none;-webkit-user-select:none}
.prr-tags{position:relative;height:46px;margin:0 14px}
.prr-tag{position:absolute;left:0;top:0;height:36px;padding:0 12px;border-radius:12px;display:flex;align-items:center;white-space:nowrap;font-weight:600;font-variant-numeric:tabular-nums;transition:opacity .16s,scale .3s ${EASE}}
.prr-area{position:relative;margin:0 14px;touch-action:pan-y;cursor:grab}
.prr-area[data-held=true]{cursor:grabbing}
.prr-bars{display:flex;align-items:flex-end;gap:2px;height:100%}
.prr-bars i{flex:1;min-width:0;border-radius:4px 4px 1px 1px;transform-origin:50% 100%;transition:transform .32s ${EASE}}
.prr-line{position:relative;height:44px;margin:0 14px}
.prr-line::before{content:"";position:absolute;left:0;right:0;top:9px;height:4px;border-radius:2px;background:var(--prr-off)}
.prr-on{position:absolute;top:9px;height:4px}
.prr-knob{position:absolute;top:-11px;width:44px;height:44px;margin-left:-22px;border-radius:22px;touch-action:none;cursor:grab;outline:0;display:grid;place-items:center}
.prr-knob::before{content:"";width:28px;height:28px;box-sizing:border-box;border-radius:14px;background:var(--prr-paper);border:3px solid var(--prr-accent);box-shadow:0 2px 8px rgb(0 0 0/.16);transition:scale .25s ${EASE}}
.prr-knob:active::before,.prr-knob[data-held=true]::before{scale:1.18}
.prr-knob:focus-visible::before{outline:2.5px solid var(--prr-ink);outline-offset:2px}
@media(prefers-reduced-motion:reduce){.prr *{transition:none!important}}
`;

export function PriceRange({ prices, defaultValue, onChange, step = 1, bars = 36, format = (n) => String(n), words = ["result", "results"], label = "Price", height = 110, ink = "#111113", paper = "#ffffff", accent = "#1d3bff", className, style }: PriceRangeProps) {
  const [min, max, counts] = useMemo(() => {
    const low = Math.floor(Math.min(...prices) / step) * step;
    const high = Math.max(low + step, Math.ceil(Math.max(...prices) / step) * step);
    const n = Array.from({ length: bars }, () => 0);
    prices.forEach((p) => n[Math.min(bars - 1, Math.floor(((p - low) / (high - low)) * bars))]!++);
    return [low, high, n] as const;
  }, [prices, step, bars]);
  const [range, setRange] = useState<[number, number]>(defaultValue ?? [min, max]);
  const [held, setHeld] = useState<0 | 1 | "both" | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const grip = useRef({ x: 0, range, moved: false });

  const part = (n: number) => (n - min) / (max - min);
  const [a, b] = [part(range[0]), part(range[1])];
  const inside = prices.filter((p) => p >= range[0] && p <= range[1]).length;
  const top = Math.max(...counts);

  // Two amounts, or one for both when there is no room.
  useLayoutEffect(() => {
    const t = tags.current;
    if (!t) return;
    const put = () => {
      const [x, y, both] = [...t.children] as HTMLElement[];
      const w = t.clientWidth;
      const [wx, wy, wb] = [x!.offsetWidth, y!.offsetWidth, both!.offsetWidth];
      const lim = (at: number, wide: number) => Math.max(-14, Math.min(w + 14 - wide, at - wide / 2));
      const [lx, ly] = [lim(a * w, wx), lim(b * w, wy)];
      const close = lx + wx + 6 > ly;
      x!.style.translate = `${lx}px 0`;
      y!.style.translate = `${ly}px 0`;
      both!.style.translate = `${lim(((a + b) / 2) * w, wb)}px 0`;
      x!.style.opacity = y!.style.opacity = close ? "0" : "1";
      x!.style.scale = y!.style.scale = close ? ".8" : "1";
      both!.style.opacity = close ? "1" : "0";
      both!.style.scale = close ? "1" : ".8";
    };
    put();
    const ro = new ResizeObserver(put);
    ro.observe(t);
    return () => ro.disconnect();
  }, [a, b, range, format]);

  const set = (next: [number, number]) => {
    const r = next.map((n) => Math.max(min, Math.min(max, Number((Math.round(n / step) * step).toFixed(6))))) as [number, number];
    if (r[0] === range[0] && r[1] === range[1]) return;
    setRange(r);
    onChange?.(r, prices.filter((p) => p >= r[0] && p <= r[1]).length);
  };
  const press = (e: React.PointerEvent, which: 0 | 1 | "both") => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { x: e.clientX, range, moved: false };
    setHeld(which);
  };
  const move = (e: React.PointerEvent) => {
    if (held === null) return;
    const g = grip.current;
    const by = ((e.clientX - g.x) / area.current!.clientWidth) * (max - min);
    if (Math.abs(e.clientX - g.x) > 3) g.moved = true;
    if (!g.moved) return;
    const [lo, hi] = g.range;
    if (held === "both") {
      const d = Math.max(min - lo, Math.min(max - hi, by));
      return set([lo + d, hi + d]);
    }
    // One handle pushes the other along.
    const to = Math.max(min, Math.min(max, g.range[held] + by));
    set(held ? [Math.min(lo, to), to] : [to, Math.max(hi, to)]);
  };
  const up = (e: React.PointerEvent) => {
    if (held === "both" && !grip.current.moved && e.type === "pointerup") {
      // A press on the bars brings the nearest handle there.
      const r = area.current!.getBoundingClientRect();
      const to = min + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (max - min);
      set(Math.abs(to - range[0]) < Math.abs(to - range[1]) ? [Math.min(to, range[1]), range[1]] : [range[0], Math.max(to, range[0])]);
    }
    setHeld(null);
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const hands = { onPointerMove: move, onPointerUp: up, onPointerCancel: up };
  const near = (i: number) => {
    if (held === null) return 0;
    const c = (i + 0.5) / bars;
    const g = (x: number) => Math.exp(-((((c - x) * bars) / 2.6) ** 2));
    return held === "both" ? 0 : g(held ? b : a);
  };
  return (
    <div ref={root} className={`prr ${className ?? ""}`} role="group" aria-label={label} style={{ color: ink, "--prr-accent": accent, "--prr-paper": paper, "--prr-ink": ink, "--prr-off": soft(16), ...style } as CSSProperties}>
      <div ref={tags} className="prr-tags" aria-hidden>
        {[format(range[0]), format(range[1]), range[0] === range[1] ? format(range[0]) : `${format(range[0])} – ${format(range[1])}`].map((t, i) => <span key={i} className="prr-tag" style={{ background: ink, color: paper }}>{t}</span>)}
      </div>
      <div ref={area} className="prr-area" data-held={held === "both"} onPointerDown={(e) => press(e, "both")} {...hands} style={{ height }}>
        <div className="prr-bars" aria-hidden>
          {counts.map((n, i) => {
            // A bar that the edge runs through is coloured up to there.
            const [x, y] = [Math.max(0, Math.min(1, a * bars - i)) * 100, Math.max(0, Math.min(1, b * bars - i)) * 100];
            return <i key={i} style={{ height: `${n ? 7 + (n / top) * 73 : 2.5}%`, transform: `scaleY(${1 + near(i) * 0.24})`, background: y <= x ? soft(16) : `linear-gradient(90deg, ${soft(16)} ${x}%, ${accent} ${x}% ${y}%, ${soft(16)} ${y}%)` }} />;
          })}
        </div>
      </div>
      <div className="prr-line">
        <span className="prr-on" style={{ left: `${a * 100}%`, right: `${(1 - b) * 100}%`, background: accent }} />
        {([0, 1] as const).map((k) => (
          <div
            key={k}
            className="prr-knob"
            data-held={held === k}
            role="slider"
            tabIndex={0}
            aria-label={k ? "To" : "From"}
            aria-valuemin={k ? range[0] : min}
            aria-valuemax={k ? max : range[1]}
            aria-valuenow={range[k]}
            aria-valuetext={format(range[k])}
            onPointerDown={(e) => press(e, k)}
            {...hands}
            onKeyDown={(e) => {
              const big = Math.max(step, (max - min) / 10);
              const by = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageUp: big, PageDown: -big, Home: -1e12, End: 1e12 }[e.key];
              if (!by) return;
              e.preventDefault();
              set(k ? [range[0], Math.max(range[0], range[1] + by)] : [Math.min(range[1], range[0] + by), range[1]]);
            }}
            style={{ left: `${(k ? b : a) * 100}%`, zIndex: held === k || (k === 0 && a > 0.95) ? 1 : undefined }}
          />
        ))}
      </div>
      <p role="status" style={{ margin: "0 14px", color: soft(72), fontVariantNumeric: "tabular-nums" }}>{inside} {words[inside === 1 ? 0 : 1]}</p>
      <style href="aceternal-pricerange" precedence="default">{CSS}</style>
    </div>
  );
}
