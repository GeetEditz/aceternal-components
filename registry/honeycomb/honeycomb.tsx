"use client";

/**
 * Honeycomb: a field of round icons you push around. The ones in the middle are large, and they shrink towards the edge.
 *
 * The idea comes from the home screen of the Apple Watch. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from "react";

export type HoneycombItem = { id: string; label: string; icon: ReactNode; color: string };

export type HoneycombProps = {
  /** The first one stands in the middle, the rest go around it. */
  items: HoneycombItem[];
  /** What an icon opens into. Leave it out and pressing only calls onOpen. */
  render?: (item: HoneycombItem) => ReactNode;
  onOpen?: (item: HoneycombItem) => void;
  /** Width of the largest icon in pixels. */
  size?: number;
  height?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.hny{box-sizing:border-box;width:100%;color:var(--hny-i);background:var(--hny-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.hny *{box-sizing:border-box}
.hny p,.hny ul,.hny ol{margin:0;padding:0;list-style:none}
:where(.hny) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.hny :focus-visible{outline:3px solid var(--hny-i);outline-offset:2px}
.hny-box{position:relative;border-radius:26px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}.hny-box:active{cursor:grabbing}
.hny-i{position:absolute;left:50%;top:calc(50% - 26px);border:0;padding:0;border-radius:50%;display:grid;place-items:center;color:#fff!important;cursor:pointer;will-change:transform}.hny-i svg{width:52%;height:52%;display:block;pointer-events:none}
.hny-name{position:absolute;left:0;right:0;bottom:12px;text-align:center;font-size:17px;font-weight:650;pointer-events:none}.hny-name span{display:inline-block;padding:7px 16px;border-radius:20px;background:var(--hny-i);color:var(--hny-p);animation:hny-n .3s cubic-bezier(.3,1.5,.5,1)}@keyframes hny-n{from{transform:scale(.88)}}
.hny-open{position:absolute;inset:0;z-index:2;color:#fff;cursor:default;touch-action:auto;clip-path:circle(var(--r) at var(--x) var(--y));transition:clip-path .5s cubic-bezier(.4,0,.15,1)}
.hny-in{height:100%;overflow:auto;scrollbar-width:none;transition:opacity .25s .16s}.hny-in::-webkit-scrollbar{display:none}.hny-open[data-shut] .hny-in{opacity:0;transition-delay:0s}
.hny-x{position:absolute;right:14px;top:14px;width:46px;height:46px;border:0;border-radius:50%;background:rgb(255 255 255/.22);color:#fff!important;display:grid;place-items:center;cursor:pointer}.hny-open :focus-visible{outline-color:#fff}
@media (prefers-reduced-motion:reduce){.hny,.hny *{transition:none!important;animation:none!important}}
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

/** Places in a honeycomb, ring by ring from the middle. */
const cells = (n: number) => {
  const out: [number, number][] = [[0, 0]];
  const step = [[-1, 1], [-1, 0], [0, -1], [1, -1], [1, 0], [0, 1]] as const;
  for (let ring = 1; out.length < n; ring++) {
    let q = ring, r = 0;
    for (const [dq, dr] of step) for (let k = 0; k < ring; k++) { out.push([q, r]); q += dq; r += dr; }
  }
  return out.slice(0, n).map(([q, r]) => [q + r / 2, r * 0.866] as const);
};
const FLAT = 0.5, SOFT = 0.4;

export function Honeycomb({ items, render, onOpen, size: most = 84, height = 460, ink = "#111113", paper = "#ffffff", className, style }: HoneycombProps) {
  const box = useRef<HTMLDivElement>(null);
  const [w] = useSize(box, [420, height]);
  const [pan, setPan] = useState<[number, number]>([0, 0]);
  const at = useRef<[number, number]>([0, 0]);
  const raf = useRef(0);
  const hand = useRef<{ x: number; y: number; from: [number, number]; last: [number, number, number]; v: [number, number]; far: boolean } | null>(null);
  const dragged = useRef(false);
  const [open, setOpen] = useState<{ item: HoneycombItem; x: number; y: number; r: number; full: boolean } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const shut = useRef<HTMLButtonElement>(null);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const size = Math.min(most, w / 5.4), up0 = 26;
  const gap = size * 1.1;
  const spots = cells(items.length).map(([x, y]) => [x * gap, y * gap] as const);
  const far = Math.max(1, ...spots.map(([x, y]) => Math.hypot(x, y)));
  const put = (v: [number, number]) => { at.current = v; setPan(v); };
  const glide = (to: [number, number], tau = 0.12) => {
    cancelAnimationFrame(raf.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put(to);
    const from = at.current;
    let t0 = 0;
    const tick = (n: number) => {
      t0 ||= n;
      const k = Math.exp((t0 - n) / 1000 / tau);
      if (k < 0.002) return put(to);
      put([to[0] + (from[0] - to[0]) * k, to[1] + (from[1] - to[1]) * k]);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const hold = ([x, y]: [number, number], soft: boolean): [number, number] => {
    const d = Math.hypot(x, y);
    if (d <= far) return [x, y];
    const k = (far + (soft ? (d - far) / 3 : 0)) / d;
    return [x * k, y * k];
  };
  /** Where an icon ends up, and how large, once the lens is over it. */
  const lens = (x: number, y: number) => {
    const d = Math.hypot(x / (w / 2), y / (height / 2 - up0));
    if (d <= FLAT) return { x, y, s: 1 };
    const e = Math.exp((FLAT - d) / SOFT);
    const k = (FLAT + SOFT * (1 - e)) / d;
    const s = Math.exp((FLAT - d) / SOFT);
    // The last ones go out completely, so that the edge stays tidy.
    return { x: x * k, y: y * k, s: s * Math.max(0, Math.min(1, (s - 0.2) / 0.12)) };
  };
  const placed = spots.map(([x, y]) => lens(x + pan[0], y + pan[1]));
  const mid = spots.reduce((b, [x, y], i) => (Math.hypot(x + pan[0], y + pan[1]) < Math.hypot(spots[b]![0] + pan[0], spots[b]![1] + pan[1]) ? i : b), 0);
  const down = (e: PointerEvent) => {
    dragged.current = false;
    if (e.button || open) return;
    cancelAnimationFrame(raf.current);
    hand.current = { x: e.clientX, y: e.clientY, from: at.current, last: [e.clientX, e.clientY, e.timeStamp], v: [0, 0], far: false };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const h = hand.current;
    if (!h) return;
    if (!h.far) {
      if (Math.hypot(e.clientX - h.x, e.clientY - h.y) < 5) return;
      h.far = dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dt = Math.max(1, e.timeStamp - h.last[2]);
    h.v = [h.v[0] * 0.6 + ((e.clientX - h.last[0]) / dt) * 400, h.v[1] * 0.6 + ((e.clientY - h.last[1]) / dt) * 400];
    h.last = [e.clientX, e.clientY, e.timeStamp];
    put(hold([h.from[0] + e.clientX - h.x, h.from[1] + e.clientY - h.y], true));
  };
  const up = (e: PointerEvent) => {
    const h = hand.current;
    hand.current = null;
    if (!h?.far) return;
    const v = e.timeStamp - h.last[2] > 80 ? [0, 0] : h.v;
    glide(hold([at.current[0] + v[0]! * 0.28, at.current[1] + v[1]! * 0.28], false), 0.28);
  };
  const press = (i: number, el: HTMLElement) => {
    const item = items[i]!;
    onOpen?.(item);
    if (!render) return glide([-spots[i]![0], -spots[i]![1]]);
    opener.current = el;
    const p = placed[i]!;
    setOpen({ item, x: w / 2 + p.x, y: height / 2 - up0 + p.y, r: (size / 2) * p.s, full: false });
    requestAnimationFrame(() => requestAnimationFrame(() => { setOpen((o) => o && { ...o, full: true }); shut.current?.focus({ preventScroll: true }); }));
  };
  const close = () => {
    setOpen((o) => o && { ...o, full: false });
    opener.current?.focus({ preventScroll: true });
    setTimeout(() => setOpen((o) => (o?.full ? o : null)), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 480);
  };
  return (
    <div className={`hny${className ? ` ${className}` : ""}`} style={{ "--hny-i": ink, "--hny-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-honeycomb" precedence="default">{CSS}</style>
      <div ref={box} className="hny-box" style={{ height }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onScroll={(e) => { e.currentTarget.scrollTop = 0; e.currentTarget.scrollLeft = 0; }}>
        <div inert={!!open?.full}>
          {items.map((it, i) => {
            const p = placed[i]!;
            return <button key={it.id} type="button" className="hny-i" aria-label={it.label} style={{ width: size, height: size, margin: -size / 2, background: it.color, transform: `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${Math.max(0.02, p.s).toFixed(3)})`, opacity: p.s < 0.12 ? 0 : 1, zIndex: Math.round(p.s * 10) > 9 ? 1 : 0 }} onFocus={(e) => e.currentTarget.matches(":focus-visible") && glide([-spots[i]![0], -spots[i]![1]])} onClick={(e) => { if (!dragged.current) press(i, e.currentTarget); }}>{it.icon}</button>;
          })}
          <div className="hny-name" aria-hidden style={{ zIndex: 1 }}><span key={mid}>{items[mid]?.label}</span></div>
        </div>
        {open ? <div className="hny-open" role="dialog" aria-label={open.item.label} data-shut={open.full ? undefined : ""} style={{ background: open.item.color, "--x": `${open.x}px`, "--y": `${open.y}px`, "--r": `${open.full ? Math.hypot(w, height) : open.r}px` } as CSSProperties} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } }}>
          <div className="hny-in">{render?.(open.item)}</div>
          <button ref={shut} type="button" className="hny-x" aria-label="Close" onClick={close}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg></button>
        </div> : null}
      </div>
    </div>
  );
}
