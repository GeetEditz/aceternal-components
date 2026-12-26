"use client";

/**
 * PriceMap: places on a map with their price on the pin. Zoom out and pins that would overlap flow together, zoom in and they part again.
 *
 * The idea comes from the map on Airbnb. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type MapPlace = { id: string; /** Place on the map, 0 to 100 across and 0 to 70 down. */ x: number; y: number; price: number; title: string; note?: string; photo?: ReactNode };

export type PriceMapProps = {
  places: MapPlace[];
  /** Drawn under the pins, as SVG in a 100 by 70 field. */
  map: ReactNode;
  /** Writes a price. */
  format?: (price: number) => string;
  /** What several places are called. */
  noun?: string;
  onPick?: (place: MapPlace | null) => void;
  height?: number;
  maxZoom?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.pmp{box-sizing:border-box;width:100%;color:var(--pmp-i);background:var(--pmp-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.pmp *{box-sizing:border-box}
.pmp p,.pmp ul,.pmp ol{margin:0;padding:0;list-style:none}
:where(.pmp) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.pmp :focus-visible{outline:3px solid var(--pmp-i);outline-offset:2px}
.pmp{position:relative;overflow:hidden;border-radius:26px}
.pmp-v{position:relative;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;outline-offset:-4px!important;border-radius:26px}.pmp-v:active{cursor:grabbing}.pmp-v>svg{position:absolute;left:0;top:0;transform-origin:0 0;display:block}
.pmp-p{position:absolute;left:0;top:0;width:0;height:0}
.pmp-p>button{position:absolute;height:40px;min-width:52px;padding:0 13px;border:0;border-radius:20px;translate:-50% -50%;background:var(--pmp-p);color:var(--pmp-i)!important;font-weight:650!important;white-space:nowrap;cursor:pointer;box-shadow:0 1px 5px rgb(0 0 0/.3);transition:transform .34s cubic-bezier(.3,1.25,.4,1),opacity .2s,background-color .2s,color .2s;font-variant-numeric:tabular-nums}.pmp-p>button:hover{z-index:2}.pmp-p>button::after{content:"";position:absolute;inset:-3px}
.pmp-p[data-in]>button{opacity:0;pointer-events:none}.pmp-p[data-many]>button{background:var(--pmp-i);color:var(--pmp-p)!important}.pmp-p[data-seen]>button{background:color-mix(in srgb,var(--pmp-i) 14%,var(--pmp-p))}.pmp-p[data-on]>button{background:var(--pmp-a);color:#fff!important}
.pmp-z{position:absolute;right:14px;top:14px;display:grid;border-radius:16px;background:var(--pmp-p);box-shadow:0 1px 5px rgb(0 0 0/.3);z-index:4}.pmp-z button{width:46px;height:46px;border:0;background:none;display:grid;place-items:center;cursor:pointer;border-radius:16px}.pmp-z button:disabled{opacity:.35;cursor:default}
.pmp-card{position:absolute;left:14px;right:14px;bottom:14px;max-width:420px;margin:0 auto;display:flex;align-items:center;gap:14px;padding:10px;border-radius:22px;background:var(--pmp-p);box-shadow:0 10px 30px rgb(0 0 0/.28);z-index:5;animation:pmp-up .4s cubic-bezier(.3,1.25,.4,1)}@keyframes pmp-up{from{transform:translateY(calc(100% + 20px))}}
.pmp-ph{flex:none;width:92px;height:92px;border-radius:15px;overflow:hidden}.pmp-ph>*{display:block;width:100%;height:100%;object-fit:cover}.pmp-tx{flex:1;min-width:0}.pmp-tx b{display:block;font-size:18px;line-height:1.15;letter-spacing:-.025em;font-weight:650}.pmp-tx span{display:block;margin-top:3px;font-size:15px}.pmp-tx strong{display:block;margin-top:5px;font-weight:650}
.pmp-x{align-self:flex-start;flex:none;width:44px;height:44px;margin:-4px -4px 0 -8px;border:0;border-radius:50%;background:none;display:grid;place-items:center;cursor:pointer}
@media (prefers-reduced-motion:reduce){.pmp,.pmp *{transition:none!important;animation:none!important}}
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

type View = { k: number; x: number; y: number };
export function PriceMap({ places, map, format = (p) => `${p} €`, noun = "places", onPick, height = 520, maxZoom = 5, ink = "#111113", paper = "#ffffff", accent = "#e5273a", className, style }: PriceMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const [w] = useSize(box, [860, height]);
  // At zoom 1 the map just covers the frame.
  const base = Math.max(w / 100, height / 70);
  const [view, setView] = useState<View>({ k: 1, x: 0.5, y: 0.5 });
  const cam = useRef(view);
  const raf = useRef(0);
  const [on, setOn] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const fingers = useRef(new Map<number, [number, number]>());
  const dragged = useRef(false);
  const flick = useRef<[number, number, number]>([0, 0, 0]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  /** x and y say which part of the map is in the middle, from 0 to 1. */
  const hold = ({ k, x, y }: View): View => { const z = Math.max(1, Math.min(maxZoom, k)), a = Math.min(0.5, w / (100 * base * z) / 2), b = Math.min(0.5, height / (70 * base * z) / 2); return { k: z, x: Math.max(a, Math.min(1 - a, x)), y: Math.max(b, Math.min(1 - b, y)) }; };
  const put = (v: View) => { cam.current = hold(v); setView(cam.current); };
  const fly = (to: View, ms = 420) => {
    cancelAnimationFrame(raf.current);
    const goal = hold(to), from = cam.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put(goal);
    let t0 = 0;
    const tick = (n: number) => {
      t0 ||= n;
      const t = Math.min(1, (n - t0) / ms), e = 1 - (1 - t) ** 3;
      // Sizes are mixed as powers, so the zoom feels even all the way.
      const k = from.k * (goal.k / from.k) ** e, s = Math.abs(goal.k - from.k) < 0.001 ? e : (1 / from.k - 1 / k) / (1 / from.k - 1 / goal.k);
      put({ k, x: from.x + (goal.x - from.x) * s, y: from.y + (goal.y - from.y) * s });
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  /** Zooms while one place on the screen stays where it is. */
  const about = (v: View, f: number, sx: number, sy: number): View => { const k = Math.max(1, Math.min(maxZoom, v.k * f)), a = 100 * base, b = 70 * base, dx = sx - w / 2, dy = sy - height / 2; return { k, x: v.x + dx / (a * v.k) - dx / (a * k), y: v.y + dy / (b * v.k) - dy / (b * k) }; };
  const local = (x: number, y: number) => { const r = box.current!.getBoundingClientRect(); return [x - r.left, y - r.top] as const; };
  const wheel = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => { wheel.current = (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); cancelAnimationFrame(raf.current); put(about(cam.current, Math.exp(-e.deltaY / 180), ...local(e.clientX, e.clientY))); }; });
  useEffect(() => { const el = box.current!, f = (e: WheelEvent) => wheel.current(e); el.addEventListener("wheel", f, { passive: false }); return () => el.removeEventListener("wheel", f); }, []);
  const s = base * view.k, ox = w / 2 - view.x * 100 * s, oy = height / 2 - view.y * 70 * s;
  // Pins that would lie on each other go to the first of them, the cheapest.
  const heads: { p: MapPlace; all: MapPlace[] }[] = [], home = new Map<string, MapPlace>();
  const many = (n: number) => `${n} ${noun}`;
  for (const p of [...places].sort((a, b) => Number(b.id === on) - Number(a.id === on) || a.price - b.price)) {
    const h = on === p.id ? undefined : heads.find((g) => g.p.id !== on && Math.abs(g.p.x - p.x) * s < 84 && Math.abs(g.p.y - p.y) * s < 42);
    if (h) { h.all.push(p); home.set(p.id, h.p); } else heads.push({ p, all: [p] });
  }
  const pick = (p: MapPlace | null) => { setOn(p?.id ?? null); if (p) setSeen((l) => (l.includes(p.id) ? l : [...l, p.id])); onPick?.(p); };
  const press = (p: MapPlace, all: MapPlace[]) => {
    if (dragged.current) return;
    if (all.length === 1) { pick(p); const y = (p.y * s + oy) > height - 170 ? p.y / 70 + 90 / (70 * s) : view.y; return fly({ k: view.k, x: view.x, y }); }
    const xs = all.map((a) => a.x), ys = all.map((a) => a.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    pick(null);
    fly({ k: Math.max(view.k * 1.5, Math.min(view.k * 2.4, (w * 0.66) / Math.max(1, x1 - x0), (height * 0.6) / Math.max(1, y1 - y0)) / base), x: (x0 + x1) / 200, y: (y0 + y1) / 140 }, 560);
  };
  const down = (e: PointerEvent) => { if (e.button || (e.target as HTMLElement).closest(".pmp-z,.pmp-card")) return; cancelAnimationFrame(raf.current); if (!fingers.current.size) dragged.current = false; fingers.current.set(e.pointerId, [e.clientX, e.clientY]); flick.current = [0, 0, e.timeStamp]; };
  const move = (e: PointerEvent<HTMLElement>) => {
    const f = fingers.current, was = f.get(e.pointerId);
    if (!was) return;
    const dx = e.clientX - was[0], dy = e.clientY - was[1];
    if (!dragged.current) { if (Math.hypot(dx, dy) < 5) return; dragged.current = true; }
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    const other = [...f].find(([id]) => id !== e.pointerId)?.[1];
    f.set(e.pointerId, [e.clientX, e.clientY]);
    const v = cam.current, z = base * v.k;
    if (other) {
      const d0 = Math.hypot(was[0] - other[0], was[1] - other[1]), d1 = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      return put(about({ ...v, x: v.x - dx / 2 / (100 * z), y: v.y - dy / 2 / (70 * z) }, d1 / (d0 || 1), ...local((e.clientX + other[0]) / 2, (e.clientY + other[1]) / 2)));
    }
    const dt = Math.max(1, e.timeStamp - flick.current[2]);
    flick.current = [flick.current[0] * 0.5 + (dx / dt) * 0.5, flick.current[1] * 0.5 + (dy / dt) * 0.5, e.timeStamp];
    put({ ...v, x: v.x - dx / (100 * z), y: v.y - dy / (70 * z) });
  };
  const up = (e: PointerEvent) => {
    if (!fingers.current.delete(e.pointerId) || fingers.current.size || !dragged.current) return;
    const [vx, vy, t] = flick.current, v = cam.current, z = base * v.k;
    if (e.timeStamp - t < 60 && Math.hypot(vx, vy) > 0.2) fly({ ...v, x: v.x - (vx * 170) / (100 * z), y: v.y - (vy * 170) / (70 * z) }, 620);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape" && on) { e.stopPropagation(); return pick(null); }
    const v = cam.current, d = 0.16 / v.k, to = { ArrowLeft: { ...v, x: v.x - d }, ArrowRight: { ...v, x: v.x + d }, ArrowUp: { ...v, y: v.y - d }, ArrowDown: { ...v, y: v.y + d }, "+": { ...v, k: v.k * 1.6 }, "=": { ...v, k: v.k * 1.6 }, "-": { ...v, k: v.k / 1.6 } }[e.key];
    if (to && !(e.ctrlKey || e.metaKey)) { e.preventDefault(); fly(to); }
  };
  const chosen = places.find((p) => p.id === on);
  return (
    <div className={`pmp${className ? ` ${className}` : ""}`} style={{ "--pmp-i": ink, "--pmp-p": paper, "--pmp-a": accent, ...style } as CSSProperties} onKeyDown={keys}>
      <style href="aceternal-pricemap" precedence="default">{CSS}</style>
      <div ref={box} className="pmp-v" role="group" tabIndex={0} aria-label="Map, move it with the arrow keys and zoom with plus and minus" style={{ height }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest("button")) fly(about(cam.current, 1.9, ...local(e.clientX, e.clientY))); }}>
        <svg viewBox="0 0 100 70" style={{ width: 100 * s, height: 70 * s, transform: `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px)` }} aria-hidden>{map}</svg>
        {places.map((p) => {
          const h = home.get(p.id), all = heads.find((g) => g.p.id === p.id)?.all ?? [p];
          return <div key={p.id} className="pmp-p" data-in={h ? "" : undefined} data-many={all.length > 1 ? "" : undefined} data-on={on === p.id ? "" : undefined} data-seen={all.length === 1 && seen.includes(p.id) ? "" : undefined} style={{ transform: `translate(${(ox + p.x * s).toFixed(2)}px,${(oy + p.y * s).toFixed(2)}px)`, zIndex: on === p.id ? 3 : h ? 0 : 1 }}>
            <button type="button" tabIndex={h ? -1 : 0} aria-hidden={h ? true : undefined} aria-label={all.length > 1 ? `${many(all.length)} from ${format(all[0]!.price)}, zoom in` : `${p.title}, ${format(p.price)}`} style={{ transform: h ? `translate(${((h.x - p.x) * s).toFixed(1)}px,${((h.y - p.y) * s).toFixed(1)}px) scale(.6)` : on === p.id ? "scale(1.14)" : "none" }} onClick={() => press(p, all)}>{all.length > 1 ? many(all.length) : format(p.price)}</button>
          </div>;
        })}
        <div className="pmp-z"><button type="button" aria-label="Zoom in" disabled={view.k >= maxZoom - 0.01} onClick={() => fly({ ...cam.current, k: cam.current.k * 1.7 })}><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M12 4v16M4 12h16" /></svg></button><button type="button" aria-label="Zoom out" disabled={view.k <= 1.01} onClick={() => fly({ ...cam.current, k: cam.current.k / 1.7 })}><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M4 12h16" /></svg></button></div>
        {chosen ? <div key={chosen.id} className="pmp-card" role="status">{chosen.photo ? <div className="pmp-ph">{chosen.photo}</div> : null}<div className="pmp-tx"><b>{chosen.title}</b>{chosen.note ? <span>{chosen.note}</span> : null}<strong>{format(chosen.price)}</strong></div><button type="button" className="pmp-x" aria-label="Close" onClick={() => pick(null)}><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg></button></div> : null}
      </div>
    </div>
  );
}
