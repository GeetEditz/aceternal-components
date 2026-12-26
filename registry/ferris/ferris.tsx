"use client";

/**
 * Ferris: your pictures on a giant wheel seen from the front. The near ones are large and rise, the far ones are tiny and sink behind them, and a soft blot follows your pointer.
 *
 * The idea comes from the home page of alessandroressia.com. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";

export type FerrisItem = { id: string; title: string; /** An image, a video or anything that fills its space. */ media: ReactNode; /** Width of the picture for a height of 1. */ ratio?: number };

export type FerrisProps = {
  /** The pictures. With fewer than 28 they come around more than once. */
  items: FerrisItem[];
  onOpen?: (item: FerrisItem) => void;
  /** "page" stands still while the page scrolls past and turns with it. "wheel" is for a full page: it takes the mouse wheel and never ends. */
  scroll?: "page" | "wheel";
  /** With "page": how far you scroll for one round, in screen heights. */
  length?: number;
  words?: { open: string; prev: string; next: string };
  /** Whether the blot follows the pointer. */
  blot?: boolean;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.fer{box-sizing:border-box;width:100%;color:var(--fer-i);background:var(--fer-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.fer *{box-sizing:border-box}
.fer p,.fer ul,.fer ol{margin:0;padding:0;list-style:none}
:where(.fer) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.fer :focus-visible{outline:3px solid var(--fer-i);outline-offset:2px}
.fer{position:relative}.fer-pin{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-user-select:none;isolation:isolate;outline-offset:-4px!important}.fer[data-w] .fer-pin{touch-action:none}
.fer-i{position:absolute;left:50%;top:50%;will-change:transform;overflow:hidden;visibility:hidden}.fer-i>*{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
.fer-v{position:absolute;left:0;right:0;height:25%;z-index:3000;pointer-events:none}.fer-v:first-of-type{top:0;background:linear-gradient(var(--fer-p) 4%,transparent)}.fer-v+.fer-v{bottom:0;background:linear-gradient(transparent,var(--fer-p) 96%)}
.fer-b,.fer-g{position:absolute;left:0;top:0;width:260px;height:260px;margin:-130px;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .35s}.fer-b{z-index:0;background:radial-gradient(closest-side,color-mix(in srgb,var(--fer-i) 82%,transparent) 0,color-mix(in srgb,var(--fer-i) 74%,transparent) 14%,color-mix(in srgb,var(--fer-i) 30%,transparent) 42%,color-mix(in srgb,var(--fer-i) 6%,transparent) 66%,transparent 78%)}.fer-g{z-index:480;-webkit-backdrop-filter:grayscale(1) contrast(1.500) brightness(1.150);backdrop-filter:grayscale(1) contrast(1.500) brightness(1.150);-webkit-mask:radial-gradient(closest-side,#000 45%,transparent);mask:radial-gradient(closest-side,#000 45%,transparent)}.fer[data-over] .fer-b,.fer[data-over] .fer-g{opacity:1}
.fer-o{position:absolute;left:0;top:0;z-index:3100;pointer-events:none;font-weight:600;padding:5px 13px;border-radius:16px;background:var(--fer-i);color:var(--fer-p);opacity:0;transition:opacity .2s}.fer[data-hit] .fer-o{opacity:1}
.fer-bar{position:absolute;left:0;right:0;bottom:0;z-index:3200;display:flex;align-items:center;gap:8px;padding:0 clamp(6px,1.500vw,20px) 8px;font-weight:600;cursor:default}.fer-bar button{min-height:44px;min-width:44px;padding:0 12px;border:0;background:none;cursor:pointer}.fer-t{margin-right:auto!important;font-size:17px}.fer-t span{display:inline-block;white-space:pre;animation:fer-l .38s calc(var(--n)*20ms) both}@keyframes fer-l{from{opacity:0;filter:blur(5px)}}
@media (prefers-reduced-motion:reduce){.fer,.fer *{transition:none!important;animation:none!important}}
`;

const NEAR = 0.78, BIG = 1 / (1 - NEAR), FAR = 1 / (1 + NEAR);
const ACROSS = [0, 0.27, -0.28, 0.06, 0.3, -0.13, 0.19, -0.31, 0.02, -0.21, 0.24, -0.05];
const pick = (i: number, k: number) => ((i * 7919 + k * 3571) % 101) / 101;
/** Pictures do not hang at even distances. */
const place = (i: number) => i + (pick(i, 2) - 0.5) * 0.6;

export function Ferris({ items, onOpen, scroll = "page", length = 4, words = { open: "Play", prev: "Prev", next: "Next" }, blot = true, ink = "#0c0c0d", paper = "#ffffff", className, style }: FerrisProps) {
  const root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  const rounds = Math.max(1, Math.ceil(28 / items.length)), n = rounds * items.length;
  const own = useRef(0);
  const hand = useRef<{ x: number; y: number; own: number; far: boolean } | null>(null);
  const skip = useRef(false);
  const wake = useRef(() => {});
  useEffect(() => {
    const el = root.current!, box = pin.current!, cards = [...box.querySelectorAll<HTMLElement>(".fer-i")], [spot, glass, tip] = [".fer-b", ".fer-g", ".fer-o"].map((q) => box.querySelector<HTMLElement>(q)!);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, now: number | null = null, speed = 0, W = 0, H = 0, shown = -1, late = 0, before = NaN, moved = 0;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0, on: false };
    const measure = () => {
      W = box.clientWidth; H = box.clientHeight;
      cards.forEach((c, i) => {
        const ratio = Number(c.dataset.r) || 16 / 9, wide = Math.min(W < 640 ? W * 0.74 : W * 0.39, H * 0.58 * ratio) * (0.72 + pick(i, 1) * 0.32);
        c.style.width = `${wide}px`; c.style.height = `${wide / ratio}px`; c.style.margin = `${-wide / ratio / 2}px 0 0 ${-wide / 2}px`;
      });
    };
    const draw = (t: number) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const r = el.getBoundingClientRect(), room = r.height - H, page = scroll === "page" && room > 1 ? Math.max(0, Math.min(1, -r.top / room)) * n : 0, raw = page + own.current;
      if (raw !== before) { before = raw; moved = t; }
      // Once you let go it settles on the nearest picture.
      const idle = t - moved > 170 && !hand.current?.far, whole = Math.round(raw), at0 = ((whole % n) + n) % n, goal = idle && !calm ? place(at0) + whole - at0 : raw;
      if (now === null) now = calm ? goal : goal - 2.6;
      const was = now;
      now = calm ? goal : now + (goal - now) * (1 - Math.exp(-dt * 5.5));
      speed += ((now - was) / Math.max(dt, 0.004) - speed) * 0.2;
      const still = (idle || calm) && Math.abs(goal - now) < 0.0008 && Math.abs(speed) < 0.01;
      if (still) now = goal;
      const lean = Math.max(-1, Math.min(1, speed / 9));
      let over = false, near = 0, best = 9;
      cards.forEach((c, i) => {
        // Where it is on the wheel. 0 is closest to you, half a round is at the back.
        const a = ((place(i) - now!) / n) * Math.PI * 2, cos = Math.cos(a), size = 1 / (1 - NEAR * cos), y = Math.sin(a) * size * H * 0.39, part = (size - FAR) / (BIG - FAR), x = ACROSS[i % 12]! * W * (W < 640 ? 0.85 : 1) * (0.92 + 0.08 * part);
        const h = c.offsetHeight * (size / BIG), w = c.offsetWidth * (size / BIG), out = Math.abs(y) - h / 2 > H / 2 + 20;
        c.style.visibility = out ? "hidden" : "visible";
        const off = Math.abs(((((i - now!) % n) + n * 1.5) % n) - n / 2);
        if (off < best) { best = off; near = i; }
        if (out) return;
        c.style.zIndex = String(10 + Math.round(size * 400));
        c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(size / BIG).toFixed(4)}) perspective(1200px) rotateX(${(lean * -9).toFixed(2)}deg) rotate(${((lean * -2.4 * x) / (W * 0.3)).toFixed(2)}deg)`;
        if (mouse.on && Math.abs(mouse.x - W / 2 - x) < w / 2 && Math.abs(mouse.y - H / 2 - y) < h / 2) over = true;
      });
      const at = near % items.length;
      // The name waits until the wheel is slow enough to read it.
      if (at !== shown && (Math.abs(speed) < 7 || t - late > 260)) { shown = at; late = t; setFront(at); }
      const chase = 1 - Math.exp(-dt * 14);
      mouse.sx += (mouse.x - mouse.sx) * chase; mouse.sy += (mouse.y - mouse.sy) * chase;
      for (const s of [spot, glass]) if (s) s.style.transform = `translate3d(${mouse.sx.toFixed(1)}px,${mouse.sy.toFixed(1)}px,0)`;
      if (tip) tip.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0) translate(calc(-100% - 14px),-50%)`;
      el.toggleAttribute("data-hit", over && !hand.current?.far);
      const rest = still && Math.hypot(mouse.x - mouse.sx, mouse.y - mouse.sy) < 0.3;
      raf = rest ? 0 : requestAnimationFrame(draw);
      if (rest) last = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    wake.current = go;
    measure();
    const size = new ResizeObserver(() => { measure(); go(); });
    size.observe(box);
    const point = (e: globalThis.PointerEvent) => { if (e.pointerType !== "mouse") return; const r = box.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; if (!mouse.on) { mouse.on = true; mouse.sx = mouse.x; mouse.sy = mouse.y; } el.setAttribute("data-over", ""); go(); };
    const leave = () => { mouse.on = false; el.removeAttribute("data-over"); el.removeAttribute("data-hit"); };
    const roll = (e: WheelEvent) => { if (scroll !== "wheel" || e.ctrlKey) return; e.preventDefault(); own.current += (e.deltaMode ? e.deltaY * 32 : e.deltaY) / 150; go(); };
    // It only starts to turn in once you see it.
    const seen = new IntersectionObserver(([e]) => { if (e!.isIntersecting) go(); });
    seen.observe(el);
    addEventListener("scroll", go, { passive: true, capture: true });
    box.addEventListener("pointermove", point);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("wheel", roll, { passive: false });
    return () => { cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); removeEventListener("scroll", go, { capture: true }); box.removeEventListener("pointermove", point); box.removeEventListener("pointerleave", leave); box.removeEventListener("wheel", roll); };
  }, [items.length, n, scroll]);
  const turn = (by: number) => { own.current = Math.round(own.current + by); wake.current(); };
  const down = (e: PointerEvent) => { skip.current = false; if (e.button || (e.target as HTMLElement).closest("button") || (e.pointerType !== "mouse" && scroll === "page")) return; hand.current = { x: e.clientX, y: e.clientY, own: own.current, far: false }; };
  const move = (e: PointerEvent<HTMLElement>) => { const h = hand.current; if (!h) return; const d = e.clientY - h.y; if (!h.far) { if (Math.abs(d) < 6) return; h.far = skip.current = true; e.currentTarget.setPointerCapture(e.pointerId); } own.current = h.own - (d / (pin.current!.clientHeight * 0.33)); wake.current(); };
  const up = () => { hand.current = null; };
  const click = (e: MouseEvent) => { if (skip.current) { skip.current = false; return; } const i = (e.target as HTMLElement).closest<HTMLElement>(".fer-i")?.dataset.i; if (i) onOpen?.(items[Number(i)]!); };
  const now = items[front]!;
  return (
    <section ref={root} className={`fer${className ? ` ${className}` : ""}`} data-w={scroll === "wheel" ? "" : undefined} style={{ height: scroll === "page" ? `${(1 + length) * 100}vh` : undefined, "--fer-i": ink, "--fer-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-ferris" precedence="default">{CSS}</style>
      <div ref={pin} className="fer-pin" role="group" aria-roledescription="carousel" aria-label="Pictures" tabIndex={0} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click}
        onKeyDown={(e) => { if (e.target !== e.currentTarget) return; const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); turn(s); } if (e.key === "Enter") onOpen?.(now); }}>
        <div className="fer-v" /><div className="fer-v" />
        {blot ? <><div className="fer-b" /><div className="fer-g" /></> : null}
        {Array.from({ length: n }, (_, i) => { const it = items[i % items.length]!; return <div key={i} className="fer-i" data-i={i % items.length} data-r={it.ratio ?? 16 / 9} aria-hidden>{it.media}</div>; })}
        {onOpen ? <span className="fer-o" aria-hidden>{words.open}</span> : null}
        <div className="fer-bar" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="fer-t" key={now.id} aria-label={now.title} style={{ textAlign: "left" }} onClick={() => onOpen?.(now)}>{[...now.title].map((c, i) => <span key={i} aria-hidden style={{ "--n": i } as CSSProperties}>{c}</span>)}</button>
          <button type="button" onClick={() => turn(-1)}>{words.prev}</button><button type="button" onClick={() => turn(1)}>{words.next}</button>
        </div>
      </div>
    </section>
  );
}
