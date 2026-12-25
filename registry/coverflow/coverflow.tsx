"use client";

/**
 * CoverFlow: covers stood in a row like records in a shop. Flick through them and the one in front turns to face you.
 *
 * The idea comes from Cover Flow in iTunes. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type Cover = { id: string; title: string; note?: string; cover: ReactNode };

export type CoverFlowProps = {
  items: Cover[];
  /** Index of the one in front. */
  value: number;
  onChange: (i: number) => void;
  /** Called when the one in front is pressed. */
  onOpen?: (id: string) => void;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.cov{box-sizing:border-box;width:100%;color:var(--cov-i);background:var(--cov-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.cov *{box-sizing:border-box}
.cov p,.cov ul,.cov ol{margin:0;padding:0;list-style:none}
:where(.cov) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.cov :focus-visible{outline:3px solid var(--cov-i);outline-offset:2px}
.cov-row{position:relative;overflow:hidden;perspective:900px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;outline-offset:-4px!important;border-radius:20px}.cov-row:active{cursor:grabbing}
.cov-c{position:absolute;left:50%;top:24px;will-change:transform}
.cov-c>div{position:absolute;inset:0;overflow:hidden;border-radius:6px}.cov-c>div>*{display:block;width:100%;height:100%;pointer-events:none}
.cov-c>.cov-mir{top:calc(100% + 3px);bottom:auto;height:100%;transform:scaleY(-1);opacity:.32;-webkit-mask:linear-gradient(transparent 58%,#000);mask:linear-gradient(transparent 58%,#000)}
.cov-c>.cov-dim{background:var(--cov-p);pointer-events:none}
.cov-txt{text-align:center;padding:4px 16px 0;min-height:56px}.cov-txt b{display:block;font-size:21px;font-weight:650;letter-spacing:-.03em}
@media (prefers-reduced-motion:reduce){.cov,.cov *{transition:none!important;animation:none!important}}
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

/** A number that can be put somewhere, or glide there and slow down on its own. */
function useGlide(first: number) {
  const at = useRef(first);
  const raf = useRef(0);
  const [p, setP] = useState(first);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const put = (v: number) => {
    cancelAnimationFrame(raf.current);
    at.current = v;
    setP(v);
  };
  const glide = (to: number, tau = 0.11) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put(to);
    cancelAnimationFrame(raf.current);
    const from = at.current;
    let start = 0;
    const tick = (n: number) => {
      start ||= n;
      const left = (from - to) * Math.exp((start - n) / 1000 / tau);
      if (Math.abs(left) < 0.0015) return put(to);
      at.current = to + left;
      setP(at.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return { p, at, put, glide };
}

export function CoverFlow({ items, value, onChange, onOpen, label = "Covers", ink = "#111113", paper = "#ffffff", className, style }: CoverFlowProps) {
  const row = useRef<HTMLDivElement>(null);
  const w = useWidth(row);
  const g = useGlide(value);
  const aim = useRef(value);
  const hand = useRef<{ x: number; p: number; last: number; t: number; v: number; far: boolean; hit: number } | null>(null);
  const size = Math.max(170, Math.min(270, w * 0.42));
  const last = items.length - 1;
  const go = (to: number, tau = 0.13) => {
    const i = Math.max(0, Math.min(last, Math.round(to)));
    aim.current = i;
    g.glide(i, tau);
    if (i !== value) onChange(i);
  };
  const live = useRef({ go, glide: g.glide });
  useEffect(() => { live.current = { go, glide: g.glide }; });
  useEffect(() => {
    if (aim.current === value) return;
    aim.current = value;
    live.current.glide(value, 0.13);
  }, [value]);
  useEffect(() => {
    const el = row.current!;
    let sum = 0;
    // Only sideways: scrolling the page goes on as usual.
    const wheel = (e: globalThis.WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      sum += e.deltaX;
      if (Math.abs(sum) < 40) return;
      live.current.go(aim.current + Math.sign(sum));
      sum = 0;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  const up = (e: PointerEvent) => {
    const h = hand.current;
    hand.current = null;
    if (!h) return;
    if (!h.far) {
      if (h.hit < 0) return;
      if (h.hit === value) return onOpen?.(items[h.hit]!.id);
      return go(h.hit);
    }
    const v = e.timeStamp - h.t > 80 ? 0 : h.v;
    go(g.at.current + v * 0.28, Math.abs(v) > 3 ? 0.28 : 0.13);
  };
  return (
    <div className={`cov${className ? ` ${className}` : ""}`} style={{ "--cov-i": ink, "--cov-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-coverflow" precedence="default">{CSS}</style>
      <div
        ref={row} className="cov-row" style={{ height: size * 1.42 + 24 }} role="slider" tabIndex={0} aria-label={label} aria-valuemin={1} aria-valuemax={items.length} aria-valuenow={value + 1} aria-valuetext={`${items[value]?.title}${items[value]?.note ? `, ${items[value]!.note}` : ""}`}
        onPointerDown={(e) => {
          if (e.button) return;
          const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-k]");
          e.currentTarget.setPointerCapture(e.pointerId);
          g.put(g.at.current);
          hand.current = { x: e.clientX, p: g.at.current, last: e.clientX, t: e.timeStamp, v: 0, far: false, hit: hit ? +hit.dataset.k! : -1 };
        }}
        onPointerMove={(e) => {
          const h = hand.current;
          if (!h) return;
          const unit = size * 0.5;
          h.v = h.v * 0.6 + ((h.last - e.clientX) / unit / Math.max(1, e.timeStamp - h.t)) * 1000 * 0.4;
          h.last = e.clientX;
          h.t = e.timeStamp;
          if (Math.abs(e.clientX - h.x) > 5) h.far = true;
          const p = h.p + (h.x - e.clientX) / unit;
          if (h.far) g.put(p < 0 ? p / 3 : p > last ? last + (p - last) / 3 : p);
        }}
        onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key === "Enter") return onOpen?.(items[value]!.id);
          const to = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 0, End: last }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          go(to);
        }}
      >
        {items.map((it, k) => {
          const d = k - g.p;
          if (Math.abs(d) > 7) return null;
          const c = Math.max(-1, Math.min(1, d));
          return (
            <div key={it.id} className="cov-c" data-k={k} aria-hidden style={{ width: size, height: size, marginLeft: -size / 2, zIndex: 100 - Math.round(Math.abs(d) * 4), transform: `translateX(${(c * size * 0.56 + d * size * 0.24).toFixed(1)}px) translateZ(${(-Math.abs(c) * size * 0.5).toFixed(1)}px) rotateY(${(-c * 58).toFixed(2)}deg)` }}>
              <div>{it.cover}</div><div className="cov-mir">{it.cover}</div><div className="cov-dim" style={{ opacity: Math.min(0.72, Math.max(0, Math.abs(d) - 1) * 0.16) }} />
            </div>
          );
        })}
      </div>
      <div className="cov-txt" aria-hidden><b>{items[value]?.title}</b>{items[value]?.note}</div>
    </div>
  );
}
