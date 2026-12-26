"use client";

/**
 * Corner: a small window that floats above your page. Throw it and it lands in a corner, push it over the edge and only a tab stays.
 *
 * The idea comes from picture in picture in FaceTime. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type CornerSpot = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type CornerProps = {
  /** What is in the window, such as a video. */
  children: ReactNode;
  /** The page it floats over. */
  behind?: ReactNode;
  /** The corner it begins in. */
  start?: CornerSpot;
  onMove?: (spot: CornerSpot, hidden: boolean) => void;
  /** Width of the window, small and large. */
  sizes?: [number, number];
  /** Width of the window for a height of 1. */
  ratio?: number;
  /** Distance to the edge. */
  margin?: number;
  height?: number;
  label?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.crn{box-sizing:border-box;position:relative;width:100%;overflow:hidden;border-radius:26px;letter-spacing:-.01em}.crn *{box-sizing:border-box}
:where(.crn) button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.crn-back{height:100%;overflow:auto;scrollbar-width:none}.crn-back::-webkit-scrollbar{display:none}
.crn-goal{position:absolute;left:0;top:0;border-radius:20px;border:3px dashed var(--crn-a);opacity:0;transition:opacity .2s,transform .28s cubic-bezier(.3,1.2,.4,1);pointer-events:none}.crn-goal[data-on]{opacity:.75}
.crn-w{position:absolute;left:0;top:0;border-radius:20px;overflow:hidden;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 12px 34px -6px rgb(0 0 0/.45);outline-offset:3px;transition:width .4s cubic-bezier(.3,1.2,.4,1),height .4s cubic-bezier(.3,1.2,.4,1)}.crn-w:active{cursor:grabbing}.crn-w:focus-visible,.crn button:focus-visible{outline:3px solid var(--crn-a)}
.crn-c{position:absolute;inset:0;transition:filter .25s}.crn-c>*{display:block;width:100%;height:100%}.crn-w[data-away] .crn-c{filter:brightness(.45)}
.crn-b{position:absolute;right:6px;bottom:6px;width:46px;height:46px;border:0;border-radius:50%;background:rgb(17 17 19/.62);color:#fff!important;display:grid;place-items:center;cursor:pointer;opacity:0;transition:opacity .2s}.crn-w:hover .crn-b,.crn-w:focus-visible .crn-b,.crn-b:focus-visible{opacity:1}@media (hover:none){.crn-b{opacity:1}}.crn-w[data-away] .crn-b{display:none}
.crn-tab{position:absolute;top:0;bottom:0;width:46px;border:0;background:none;color:#fff!important;display:grid;place-items:center;cursor:pointer;animation:crn-in .3s .1s both}@keyframes crn-in{from{opacity:0}}
.crn-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.crn,.crn *{transition:none!important;animation:none!important}}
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

const PEEK = 46;

export function Corner({ children, behind, start = "bottom-right", onMove, sizes = [220, 340], ratio = 1.5, margin = 16, height = 520, label = "Small window", accent = "#1f3bff", className, style }: CornerProps) {
  const root = useRef<HTMLDivElement>(null), win = useRef<HTMLDivElement>(null), goal = useRef<HTMLDivElement>(null);
  const [W, H] = useSize(root, [860, height]);
  const [spot, setSpot] = useState<{ r: boolean; b: boolean; away: boolean }>({ r: start.endsWith("right"), b: start.startsWith("bottom"), away: false });
  const [large, setLarge] = useState(false);
  const [aim, setAim] = useState(false);
  const pos = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const raf = useRef(0);
  const hand = useRef<{ dx: number; dy: number; x: number; y: number; t: number; far: boolean } | null>(null);
  const dragged = useRef(false);
  const w = Math.min(sizes[large ? 1 : 0], W - margin * 2), h = w / ratio;
  const place = (s: { r: boolean; b: boolean; away: boolean }) => ({ x: s.away ? (s.r ? W - PEEK : PEEK - w) : s.r ? W - w - margin : margin, y: s.b ? H - h - margin : margin });
  const put = () => { if (win.current && pos.current) win.current.style.transform = `translate3d(${pos.current.x.toFixed(2)}px,${pos.current.y.toFixed(2)}px,0)`; };
  const to = place(spot);
  useEffect(() => {
    // A spring that starts with the speed of your hand.
    if (hand.current?.far) return;
    const g = { x: to.x, y: to.y }, p = (pos.current ??= { ...g, vx: 0, vy: 0 });
    cancelAnimationFrame(raf.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { Object.assign(p, g, { vx: 0, vy: 0 }); return put(); }
    let last = 0;
    const tick = (n: number) => {
      let dt = Math.min(0.034, last ? (n - last) / 1000 : 0.016);
      last = n;
      for (; dt > 0; dt -= 0.004) { const s = Math.min(dt, 0.004); p.vx += ((g.x - p.x) * 210 - p.vx * 23) * s; p.vy += ((g.y - p.y) * 210 - p.vy * 23) * s; p.x += p.vx * s; p.y += p.vy * s; }
      if (Math.hypot(g.x - p.x, g.y - p.y) < 0.3 && Math.hypot(p.vx, p.vy) < 6) { Object.assign(p, g, { vx: 0, vy: 0 }); return put(); }
      put();
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [to.x, to.y, spot]);
  const go = (s: typeof spot) => { setSpot(s); if (s.r !== spot.r || s.b !== spot.b || s.away !== spot.away) onMove?.(`${s.b ? "bottom" : "top"}-${s.r ? "right" : "left"}`, s.away); };
  /** Where it would come to rest if you let go now. */
  const guess = () => { const p = pos.current!, x = p.x + p.vx * 0.16, y = p.y + p.vy * 0.16, over = Math.max(-p.x, p.x + w - W) > w * 0.36; return { r: x + w / 2 > W / 2, b: y + h / 2 > H / 2, away: over }; };
  const down = (e: PointerEvent) => { dragged.current = false; if (e.button) return; cancelAnimationFrame(raf.current); const p = pos.current ?? { ...to, vx: 0, vy: 0 }; pos.current = p; p.vx = p.vy = 0; hand.current = { dx: p.x - e.clientX, dy: p.y - e.clientY, x: e.clientX, y: e.clientY, t: e.timeStamp, far: false }; };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = hand.current, p = pos.current;
    if (!d || !p) return;
    if (!d.far) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return; d.far = dragged.current = true; d.dx = p.x - e.clientX; d.dy = p.y - e.clientY; e.currentTarget.setPointerCapture(e.pointerId); setAim(true); }
    const x = e.clientX + d.dx, y = Math.max(-h * 0.25, Math.min(H - h * 0.75, e.clientY + d.dy)), dt = Math.max(1, e.timeStamp - d.t) / 1000;
    p.vx = p.vx * 0.55 + ((x - p.x) / dt) * 0.45; p.vy = p.vy * 0.55 + ((y - p.y) / dt) * 0.45;
    p.x = x; p.y = y; d.t = e.timeStamp;
    put();
    const s = place(guess());
    if (goal.current) goal.current.style.transform = `translate(${s.x}px,${s.y}px)`;
  };
  const up = (e: PointerEvent) => { const d = hand.current, p = pos.current; hand.current = null; setAim(false); if (!d || !p) return; if (!d.far) { setSpot({ ...spot }); return; } if (e.timeStamp - d.t > 90) p.vx = p.vy = 0; go(guess()); };
  const keys = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const s = { ArrowLeft: spot.r ? { ...spot, r: false, away: false } : { ...spot, away: true }, ArrowRight: spot.r ? { ...spot, away: true } : { ...spot, r: true, away: false }, ArrowUp: { ...spot, b: false }, ArrowDown: { ...spot, b: true }, Escape: { ...spot, away: true }, Enter: { ...spot, away: false } }[e.key];
    if (!s) return;
    e.preventDefault();
    // Coming back from the edge is the way you came.
    if (spot.away && ((e.key === "ArrowLeft" && spot.r) || (e.key === "ArrowRight" && !spot.r))) return go({ ...spot, away: false });
    go(s);
  };
  const words = `${spot.b ? "bottom" : "top"} ${spot.r ? "right" : "left"}`;
  return (
    <div ref={root} className={`crn${className ? ` ${className}` : ""}`} style={{ height, "--crn-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-corner" precedence="default">{CSS}</style>
      <div className="crn-back">{behind}</div>
      <div ref={goal} className="crn-goal" data-on={aim ? "" : undefined} style={{ width: w, height: h }} />
      <div ref={win} className="crn-w" role="group" tabIndex={0} aria-label={`${label}, ${spot.away ? "hidden at the edge" : words}. Arrow keys move it.`} data-away={spot.away ? "" : undefined} style={{ width: w, height: h, transform: `translate3d(${to.x}px,${to.y}px,0)` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys} onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest("button")) setLarge(!large); }}>
        <div className="crn-c" inert={spot.away}>{children}</div>
        <button type="button" className="crn-b" aria-label={large ? "Make it smaller" : "Make it larger"} onClick={() => { if (!dragged.current) setLarge(!large); }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={large ? "M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7" : "M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"} /></svg></button>
        {spot.away ? <button type="button" className="crn-tab" aria-label="Bring it back" style={spot.r ? { left: 0 } : { right: 0 }} onClick={() => { if (!dragged.current) go({ ...spot, away: false }); }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={spot.r ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg></button> : null}
      </div>
      <span className="crn-sr" role="status">{spot.away ? "Hidden at the edge" : words}</span>
    </div>
  );
}
