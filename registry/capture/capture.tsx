"use client";

/*
  Capture: take a picture of a part of the page. Draw a box, let go, and that piece flies into the corner, where you can
  open it or flick it away. It copies the real elements, so it needs no permission and stays sharp.

  The idea comes from screenshots on the Mac. This is an independent version, with no code of theirs.
  Self-contained: React only.
*/

import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from "react";

export type CaptureBox = { x: number; y: number; width: number; height: number };
export type CaptureShot = CaptureBox & { id: number };
export type CaptureHandle = { /** Starts choosing a box. */ start: () => void };

export type CaptureProps = {
  /** What can be captured. */
  children: ReactNode;
  /** Use it to start from your own button. */
  ref?: Ref<CaptureHandle>;
  /** Called with each picture taken: where it is, in pixels. */
  onCapture?: (shot: CaptureShot) => void;
  /** Called with what is left after one is thrown away. */
  onRemove?: (id: number) => void;
  /** Under an opened picture, such as a field for a note. */
  footer?: (shot: CaptureShot, close: () => void) => ReactNode;
  /** Colour of the box. */
  accent?: string;
  /** How wide the small picture in the corner is. */
  thumb?: number;
  /** Called when choosing starts and stops. */
  onActiveChange?: (active: boolean) => void;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.cpt{position:relative;overflow:hidden;font-family:inherit}
.cpt-o{position:absolute;inset:0;z-index:20;cursor:crosshair;touch-action:none;outline:none;user-select:none;-webkit-user-select:none;animation:cpt-in .2s}
@keyframes cpt-in{from{opacity:0}}
.cpt-v{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.cpt-b{position:absolute;left:0;top:0;pointer-events:none;box-sizing:border-box;border:2px solid #fff;outline:1px solid rgb(0 0 0/.35)}
.cpt-b i{position:absolute;width:12px;height:12px;border-radius:50%;background:var(--cpt-a);border:2.5px solid #fff;box-sizing:border-box;box-shadow:0 1px 3px rgb(0 0 0/.4)}
.cpt-z{position:absolute;left:0;top:0;pointer-events:none;padding:0 10px;height:30px;line-height:30px;border-radius:9px;background:var(--cpt-a);color:#fff;font-size:15px;font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
.cpt-x{position:absolute;left:0;top:0;pointer-events:none;background:#fff;mix-blend-mode:difference;opacity:.85}
.cpt-s{position:absolute;left:0;top:0;z-index:21;overflow:hidden;background:#fff;transform-origin:0 0;cursor:grab;touch-action:none;will-change:transform;outline:none;box-shadow:0 0 0 1px rgb(0 0 0/.12)}
.cpt-s:active{cursor:grabbing}
.cpt-s:focus-visible{outline:3px solid var(--cpt-a);outline-offset:3px}
.cpt-s[data-open]{z-index:24;cursor:default}
.cpt-c{position:absolute;pointer-events:none}
.cpt-f{position:absolute;inset:0;background:#fff;pointer-events:none;opacity:0}
.cpt-h{position:absolute;inset:0;z-index:23;background:rgb(12 13 16/.6);opacity:0;pointer-events:none;transition:opacity .3s;border:0;padding:0;width:100%}
.cpt-h[data-on]{opacity:1;pointer-events:auto}
.cpt-n{position:absolute;z-index:25;left:0;right:0;display:grid;justify-items:center;animation:cpt-up .4s .16s cubic-bezier(.3,1.2,.4,1) both;pointer-events:none}
.cpt-n>*{pointer-events:auto}
@keyframes cpt-up{from{opacity:0;transform:translateY(18px)}}
@media(prefers-reduced-motion:reduce){.cpt-o,.cpt-n{animation:none}}
`;

type Spring = { x: number; v: number };
type Look = { x: number; y: number; k: number; r: number };
const EDGE = 20;

/** A copy of the page as it is now, that nothing can reach. */
function copyOf(from: HTMLElement): HTMLElement {
  const to = from.cloneNode(true) as HTMLElement;
  const a = from.querySelectorAll<HTMLElement>("canvas,input,textarea,select"), b = to.querySelectorAll<HTMLElement>("canvas,input,textarea,select");
  a.forEach((el, i) => {
    const c = b[i];
    if (el instanceof HTMLCanvasElement && c instanceof HTMLCanvasElement) { try { c.getContext("2d")?.drawImage(el, 0, 0); } catch { /* left empty */ } }
    else if ("value" in el && c && "value" in c) c.value = el.value;
  });
  to.inert = true;
  to.setAttribute("aria-hidden", "true");
  return to;
}

export function Capture({ children, ref, onCapture, onRemove, footer, accent = "#0a6cff", thumb = 168, onActiveChange, className, style }: CaptureProps) {
  const root = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [box, setBox] = useState<CaptureBox | null>(null);
  const [mouse, setMouse] = useState<[number, number] | null>(null);
  const [shots, setShots] = useState<(CaptureShot & { node: HTMLElement; pw: number; ph: number })[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  const from = useRef<{ x: number; y: number; id: number } | null>(null);
  const space = useRef(false);
  const count = useRef(0);
  const back = useRef<Element | null>(null);

  const go = useCallback((v: boolean) => { setActive(v); setBox(null); setMouse(null); from.current = null; onActiveChange?.(v); if (v) back.current = document.activeElement; else (back.current as HTMLElement | null)?.focus?.(); }, [onActiveChange]);
  useImperativeHandle(ref, () => ({ start: () => { setOpen(null); go(true); } }), [go]);
  useEffect(() => { const ro = new ResizeObserver(() => setSize([root.current!.clientWidth, root.current!.clientHeight])); ro.observe(root.current!); return () => ro.disconnect(); }, []);
  useEffect(() => { if (active) layer.current?.focus({ preventScroll: true }); }, [active]);
  useEffect(() => {
    if (!active) return;
    const k = (e: globalThis.KeyboardEvent) => { if (e.code === "Space") { space.current = e.type === "keydown"; if (from.current) e.preventDefault(); } };
    window.addEventListener("keydown", k); window.addEventListener("keyup", k);
    return () => { space.current = false; window.removeEventListener("keydown", k); window.removeEventListener("keyup", k); };
  }, [active]);

  const shoot = (b: CaptureBox) => {
    const p = page.current!, shot = { ...b, id: ++count.current };
    setShots((s) => [...s.slice(-3), { ...shot, node: copyOf(p), pw: p.offsetWidth, ph: p.offsetHeight }]);
    go(false);
    onCapture?.(shot);
  };
  const at = (e: PointerEvent): [number, number] => { const r = root.current!.getBoundingClientRect(); return [Math.max(0, Math.min(r.width, e.clientX - r.left)), Math.max(0, Math.min(r.height, e.clientY - r.top))]; };
  const move = (e: PointerEvent) => {
    const [x, y] = at(e), f = from.current, old = mouse;
    setMouse(e.pointerType === "mouse" || f ? [x, y] : null);
    if (!f) return;
    if (space.current && old && box) { const dx = x - old[0], dy = y - old[1]; f.x += dx; f.y += dy; }
    setBox({ x: Math.min(x, f.x), y: Math.min(y, f.y), width: Math.abs(x - f.x), height: Math.abs(y - f.y) });
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); go(false); return; }
    const [w, h] = size, b = box ?? { x: w * 0.25, y: h * 0.25, width: w * 0.5, height: h * 0.4 };
    if (e.key === "Enter") { e.preventDefault(); if (box) shoot(b); else setBox(b); return; }
    const d = ({ ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] } as Record<string, [number, number]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setBox(e.shiftKey ? { ...b, width: Math.max(40, Math.min(w - b.x, b.width + d[0])), height: Math.max(40, Math.min(h - b.y, b.height + d[1])) } : { ...b, x: Math.max(0, Math.min(w - b.width, b.x + d[0])), y: Math.max(0, Math.min(h - b.height, b.y + d[1])) });
  };
  const remove = (id: number) => { setShots((s) => s.filter((x) => x.id !== id)); setOpen((o) => (o === id ? null : o)); onRemove?.(id); };

  const [w, h] = size;
  const B = box && (box.width > 2 || box.height > 2) ? box : null;
  const opened = shots.find((s) => s.id === open);
  const room = footer ? 120 : 0;
  const bigK = opened ? Math.min((w - 48) / opened.width, (h - 64 - room) / opened.height, 2.4) : 1;

  return (
    <div ref={root} className={`cpt${className ? ` ${className}` : ""}`} style={{ "--cpt-a": accent, ...style } as CSSProperties} onKeyDown={(e) => { if (e.key === "Escape" && open !== null) { const id = open; setOpen(null); root.current?.querySelector<HTMLElement>(`[data-shot="${id}"]`)?.focus(); } }}>
      <style href="aceternal-capture" precedence="medium">{CSS}</style>
      <div ref={page} inert={active || open !== null}>{children}</div>
      <button type="button" className="cpt-h" tabIndex={open === null ? -1 : 0} aria-label="Close the picture" data-on={open !== null || undefined} onClick={() => setOpen(null)} />
      {shots.map((s, i) => (
        <Thumb key={s.id} shot={s} open={s.id === open} depth={shots.length - 1 - i} stage={size} thumb={Math.min(thumb, w * 0.4)}
          big={{ k: bigK, x: (w - s.width * bigK) / 2, y: (h - room - s.height * bigK) / 2, r: 0 }} onOpen={() => setOpen(s.id)} onGone={() => remove(s.id)} />
      ))}
      {opened && footer && <div className="cpt-n" style={{ top: (h - room - opened.height * bigK) / 2 + opened.height * bigK + 20 }}>{footer(opened, () => setOpen(null))}</div>}
      {active && (
        <div ref={layer} className="cpt-o" tabIndex={0} role="application" aria-label="Choose what to capture. Press Enter for a box, arrow keys move it, Shift and arrow keys change its size, Enter takes the picture, Escape stops." onKeyDown={key}
          onPointerDown={(e) => { if (e.button) return; e.preventDefault(); layer.current?.focus({ preventScroll: true }); const [x, y] = at(e); from.current = { x, y, id: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId); setBox({ x, y, width: 0, height: 0 }); setMouse([x, y]); }}
          onPointerMove={move} onPointerCancel={() => { from.current = null; setBox(null); }} onPointerUp={() => { if (!from.current) return; from.current = null; if (box && box.width > 16 && box.height > 16) shoot(box); else setBox(null); }}>
          <svg className="cpt-v" aria-hidden><path fillRule="evenodd" fill="rgb(12 13 16/.46)" d={`M0 0H${w}V${h}H0Z${B ? `M${B.x} ${B.y}h${B.width}v${B.height}h${-B.width}Z` : ""}`} /></svg>
          {mouse && !B && <><div className="cpt-x" style={{ width: 1, height: "100%", transform: `translateX(${mouse[0]}px)` }} /><div className="cpt-x" style={{ height: 1, width: "100%", transform: `translateY(${mouse[1]}px)` }} /></>}
          {B && <div className="cpt-b" style={{ width: B.width, height: B.height, transform: `translate(${B.x}px,${B.y}px)` }}>{[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => <i key={`${a}${b}`} style={{ left: a ? "auto" : -7, right: a ? -7 : "auto", top: b ? "auto" : -7, bottom: b ? -7 : "auto" }} />)}</div>}
          {B && <div className="cpt-z" style={{ transform: `translate(${Math.min(w - 124, B.x + B.width / 2)}px,${B.y + B.height + 48 > h ? B.y + B.height - 42 : B.y + B.height + 14}px) translateX(-50%)`, left: 0 }}>{Math.round(B.width)} × {Math.round(B.height)}</div>}
        </div>
      )}
    </div>
  );
}

function Thumb({ shot, open, depth, stage, thumb, big, onOpen, onGone }: { shot: CaptureShot & { node: HTMLElement; pw: number; ph: number }; open: boolean; depth: number; stage: [number, number]; thumb: number; big: Look; onOpen: () => void; onGone: () => void }) {
  const el = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null), flash = useRef<HTMLDivElement>(null);
  const [w, h] = stage;
  const k = Math.min(thumb / shot.width, (thumb * 0.8) / shot.height);
  // In the corner, newest on top, the older ones peeping out behind it.
  const small: Look = { k: k * (1 - depth * 0.05), x: w - EDGE - shot.width * k + depth * 3, y: h - EDGE - shot.height * k - depth * 12, r: depth ? (depth % 2 ? -4 : 3) : 0 };
  const goal = open ? big : small;
  const s = useRef<{ x: Spring; y: Spring; k: Spring; r: Spring }>({ x: { x: shot.x, v: 0 }, y: { x: shot.y, v: 0 }, k: { x: 1, v: 0 }, r: { x: 0, v: 0 } });
  const drag = useRef<{ id: number; px: number; py: number; dx: number; moved: boolean; v: number; t: number } | null>(null);
  const leaving = useRef(false);
  const born = useRef(0);
  const raf = useRef(0);
  const want = useRef(goal);
  const gone = useRef(onGone);
  useEffect(() => { gone.current = onGone; });

  useLayoutEffect(() => { const i = inner.current!; i.replaceChildren(shot.node); return () => i.replaceChildren(); }, [shot.node]);

  const run = useCallback(() => {
    if (raf.current) return;
    let last = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000) / 5, q = s.current, g = want.current;
      last = now;
      raf.current = 0;
      if (!born.current) { born.current = now; flash.current?.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 260, easing: "ease-out" }); }
      const wait = now - born.current < 130 && !still;
      let rest = 0;
      if (!wait) for (const n of ["x", "y", "k", "r"] as const) {
        const b = q[n], to = n === "x" ? g.x + (drag.current?.dx ?? 0) + (leaving.current ? 500 : 0) : g[n];
        if (still && !drag.current) { b.x = to; b.v = 0; continue; }
        // Across a little later than down, so it travels in a curve.
        const [K, C] = drag.current ? [900, 55] : n === "x" ? [120, 19] : n === "y" ? [150, 21] : [150, 22];
        for (let i = 0; i < 5; i++) { b.v += (K * (to - b.x) - C * b.v) * dt; b.x += b.v * dt; }
        rest += Math.abs(to - b.x) * (n === "k" ? 200 : 1) + Math.abs(b.v) * (n === "k" ? 60 : 0.3);
      }
      const e = el.current;
      if (e) {
        const lift = Math.min(1, Math.max(0, (now - born.current) / 200)), z = Math.max(0.01, q.k.x);
        e.style.transform = `translate(${q.x.x}px,${q.y.x}px) rotate(${q.r.x.toFixed(2)}deg) scale(${z})`;
        e.style.borderRadius = `${(lift * 12) / z}px`;
        e.style.boxShadow = `0 0 0 ${1 / z}px rgb(0 0 0/.12),0 0 0 ${(lift * 4) / z}px #fff,0 ${(lift * 12) / z}px ${(lift * 34) / z}px ${(4 * lift) / z}px rgb(0 0 0/.34)`;
      }
      if (leaving.current && q.x.x > w + 40) { gone.current(); return; }
      if (wait || drag.current || rest > 0.15) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [w]);
  useEffect(() => { want.current = goal; run(); });
  useEffect(() => () => { cancelAnimationFrame(raf.current); raf.current = 0; }, []);

  return (
    <div ref={el} className="cpt-s" data-shot={shot.id} data-open={open || undefined} tabIndex={0} role="button" aria-label={`Picture ${shot.id}, ${Math.round(shot.width)} by ${Math.round(shot.height)}. Enter opens it, Delete throws it away.`} style={{ width: shot.width, height: shot.height, transform: `translate(${shot.x}px,${shot.y}px)` }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); leaving.current = true; run(); } }}
      onPointerDown={(e) => { if (e.button || open) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, dx: 0, moved: false, v: 0, t: e.timeStamp }; run(); }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const x = e.clientX - d.px, nx = x > 0 ? x : x * 0.2; d.v = (nx - d.dx) / Math.max(1, e.timeStamp - d.t); d.t = e.timeStamp; d.dx = nx; if (Math.hypot(x, e.clientY - d.py) > 5) d.moved = true; run(); }}
      onPointerUp={() => { const d = drag.current; drag.current = null; if (!d) return; if (!d.moved) onOpen(); else if (d.dx > 60 || d.v > 0.5) leaving.current = true; run(); }}
      onPointerCancel={() => { drag.current = null; run(); }}>
      <div ref={inner} className="cpt-c" style={{ left: -shot.x, top: -shot.y, width: shot.pw, height: shot.ph }} />
      <div ref={flash} className="cpt-f" />
    </div>
  );
}
