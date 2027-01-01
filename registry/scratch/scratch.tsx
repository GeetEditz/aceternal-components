"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
  Scratch: something under a layer of silver. Rub it off with a finger or the mouse: the foil comes away in crumbs, and
  once most of it is gone the rest lets go by itself. With the keyboard, Enter scratches it for you. React only.
*/

export type ScratchProps = {
  /** What is under the foil. */
  children: ReactNode;
  /** Words on the foil. */
  hint?: string;
  /** How much has to be gone before the rest lets go, 0 to 1. */
  enough?: number;
  onReveal?: () => void;
  /** Width of the coin, in px. */
  coin?: number;
  /** Colours of the foil, from dark to light. */
  foil?: [string, string, string];
  foilInk?: string;
  /** What it is, for screen readers. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.scr{position:relative;isolation:isolate;border-radius:inherit}
.scr-u{border-radius:inherit}
.scr:not([data-done]) .scr-u{-webkit-user-select:none;user-select:none}
.scr-f{position:absolute;inset:0;z-index:1;display:block;width:100%;height:100%;padding:0;border:0;border-radius:inherit;background:none;overflow:hidden;cursor:grab;touch-action:none;outline-offset:3px;outline-color:#2f6bff;-webkit-tap-highlight-color:transparent}
.scr-f:active{cursor:grabbing}
.scr-f canvas{position:absolute;inset:0;width:100%;height:100%}
.scr-d{position:absolute;inset:-60px -16px -160px;z-index:2;width:calc(100% + 32px);height:calc(100% + 220px);pointer-events:none}
.scr[data-done] .scr-f{visibility:hidden;pointer-events:none}
`;
type Crumb = { x: number; y: number; vx: number; vy: number; r: number; w: number; a: number; s: number; life: number; c: string };

export function Scratch({ children, hint = "Scratch here", enough = 0.52, onReveal, coin = 42, foil = ["#a9adb5", "#c9ccd2", "#eef0f3"], foilInk = "#6d727b", label = "Scratch to reveal", className, style }: ScratchProps) {
  const box = useRef<HTMLDivElement>(null), top = useRef<HTMLCanvasElement>(null), dust = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const say = useRef(onReveal), auto = useRef<() => void>(() => {});
  useEffect(() => { say.current = onReveal; });
  const look = [hint, coin, enough, foilInk, ...foil].join("|");

  useEffect(() => {
    if (done) return;
    const el = box.current!, c = top.current!, d = dust.current!, g = c.getContext("2d")!, h = d.getContext("2d")!, btn = c.parentElement!;
    const dpr = Math.min(2, devicePixelRatio || 1), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, last = 0, over = false, out = 0, touched = false, crumbs: Crumb[] = [], strokes: [number, number][] = [];
    // A coarse grid says how much is gone, without reading pixels back.
    const cell = 9;
    let cols = 0, rows = 0, gone = new Uint8Array(0), count = 0;

    const paint = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = "source-over";
      const s = g.createLinearGradient(0, 0, W, H * 0.9);
      s.addColorStop(0, foil[1]); s.addColorStop(0.22, foil[2]); s.addColorStop(0.4, foil[1]); s.addColorStop(0.62, foil[0]); s.addColorStop(0.8, foil[2]); s.addColorStop(1, foil[1]);
      g.fillStyle = s; g.fillRect(0, 0, W, H);
      // Brushed metal: hair lines, always the same ones.
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < H * 1.5; i++) { g.fillStyle = rnd() > 0.5 ? "#ffffff24" : "#00000010"; g.fillRect(rnd() * W - W * 0.3, rnd() * H, W * (0.2 + rnd() * 0.8), 0.6); }
      g.fillStyle = foilInk; g.textAlign = "center"; g.textBaseline = "middle";
      const size = Math.max(14, Math.min(22, H * 0.15));
      g.font = `600 ${size}px ${getComputedStyle(el).fontFamily}`; g.letterSpacing = "-0.3px";
      g.fillText(hint, W / 2, H / 2 + 1);
    };
    const crumb = (x: number, y: number, dx: number, dy: number) => {
      if (calm || crumbs.length > 260) return;
      const a = Math.random() * 6.28, r = coin / 2;
      crumbs.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: dx * 5 + Math.cos(a) * 46, vy: dy * 4 + Math.sin(a) * 40 - 60, r: 1 + Math.random() * 2.6, w: 0.4 + Math.random() * 0.8, a: Math.random() * 6, s: (Math.random() - 0.5) * 16, life: 1, c: foil[Math.floor(Math.random() * 3)]! });
    };
    /** One rub, from there to here. Its edge is ragged, as a coin leaves it. */
    const rub = (x0: number, y0: number, x: number, y: number) => {
      touched = true;
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "#000"; g.strokeStyle = "#000"; g.lineCap = "round"; g.lineWidth = coin * 0.8;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x + 0.01, y); g.stroke();
      const len = Math.hypot(x - x0, y - y0), n = Math.max(1, Math.ceil(len / 3)), r = coin / 2;
      for (let i = 0; i < n; i++) {
        const k = i / n, px = x0 + (x - x0) * k, py = y0 + (y - y0) * k;
        for (let j = 0; j < 5; j++) { const a = Math.random() * 6.28, q = r * (0.72 + Math.random() * 0.34); g.beginPath(); g.ellipse(px + Math.cos(a) * q, py + Math.sin(a) * q, 1 + Math.random() * 3.4, 0.6 + Math.random() * 1.5, a, 0, 6.29); g.fill(); }
        let fresh = 0;
        const c0 = Math.max(0, Math.floor((px - r * 0.8) / cell)), c1 = Math.min(cols - 1, Math.floor((px + r * 0.8) / cell)), r0 = Math.max(0, Math.floor((py - r * 0.8) / cell)), r1 = Math.min(rows - 1, Math.floor((py + r * 0.8) / cell));
        for (let a = c0; a <= c1; a++) for (let b = r0; b <= r1; b++) if (!gone[b * cols + a] && Math.hypot((a + 0.5) * cell - px, (b + 0.5) * cell - py) < r * 0.86) { gone[b * cols + a] = 1; count++; fresh++; }
        // Only new ground makes crumbs.
        for (let j = 0; j < Math.min(3, fresh); j++) crumb(px, py, x - x0, y - y0);
      }
      if (!over && count / gone.length > enough) { over = true; say.current?.(); }
      wake();
    };
    const step = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
      last = t;
      if (strokes.length) { const n = calm ? strokes.length : 3; for (let i = 0; i < n && strokes.length > 1; i++) { const a = strokes.shift()!, b = strokes[0]!; rub(a[0], a[1], b[0], b[1]); } if (strokes.length < 2) strokes = []; }
      if (over && !strokes.length) { out = Math.min(1, out + dt / (calm ? 0.01 : 0.42)); c.style.opacity = String(1 - out * out); }
      h.setTransform(dpr, 0, 0, dpr, 0, 0); h.clearRect(0, 0, W + 32, H + 220); h.translate(16, 60);
      crumbs = crumbs.filter((p) => p.life > 0);
      for (const p of crumbs) {
        p.vy += 900 * dt; p.vx *= 1 - 1.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt; p.life -= dt * 1.35;
        h.save(); h.translate(p.x, p.y); h.rotate(p.a); h.scale(1, p.w * Math.abs(Math.cos(p.a * 1.4)) + 0.15); h.globalAlpha = Math.min(1, p.life * 2.5); h.fillStyle = p.c; h.fillRect(-p.r, -p.r, p.r * 2, p.r * 1.5); h.restore();
      }
      raf = crumbs.length || strokes.length || (over && out < 1) ? requestAnimationFrame(step) : 0;
      if (!raf && over) setDone(true);
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    auto.current = () => {
      if (strokes.length || over) return;
      // A zigzag across it, as a hand would.
      const n = Math.ceil(H / (coin * 0.62)), m = coin * 0.3;
      for (let i = 0; i <= n; i++) for (let k = 0; k <= 14; k++) { const f = i % 2 ? 1 - k / 14 : k / 14; strokes.push([m + (W - 2 * m) * f, Math.min(H, ((i + k / 14) / n) * H)]); }
      wake();
    };
    let at: [number, number] | null = null;
    const spot = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
    const down = (e: PointerEvent) => { if (e.button) return; btn.setPointerCapture(e.pointerId); at = spot(e); rub(...at, ...at); };
    const move = (e: PointerEvent) => { if (!at) return; for (const p of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const n = spot(p); rub(...at, ...n); at = n; } };
    const up = () => { at = null; };
    btn.addEventListener("pointerdown", down); btn.addEventListener("pointermove", move); btn.addEventListener("pointerup", up); btn.addEventListener("pointercancel", up);
    const o = new ResizeObserver(() => {
      const w = el.clientWidth, t = el.clientHeight;
      if (!w || !t || (touched && Math.abs(w - W) < 1 && Math.abs(t - H) < 1)) return;
      W = w; H = t; touched = false; count = 0; cols = Math.ceil(W / cell); rows = Math.ceil(H / cell); gone = new Uint8Array(cols * rows);
      c.width = W * dpr; c.height = H * dpr; d.width = (W + 32) * dpr; d.height = (H + 220) * dpr;
      paint();
    });
    o.observe(el);
    void document.fonts?.ready.then(() => { if (!touched && W) paint(); });
    return () => { o.disconnect(); cancelAnimationFrame(raf); btn.removeEventListener("pointerdown", down); btn.removeEventListener("pointermove", move); btn.removeEventListener("pointerup", up); btn.removeEventListener("pointercancel", up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look, done]);

  return (
    <div ref={box} className={className ? `scr ${className}` : "scr"} data-done={done ? "" : undefined} style={style}>
      <style href="scratch" precedence="default">{CSS}</style>
      <div className="scr-u" inert={!done} aria-live="polite">{children}</div>
      <button type="button" className="scr-f" aria-label={label} tabIndex={done ? -1 : 0} onClick={(e) => { if (!e.detail) auto.current(); }}><canvas ref={top} aria-hidden /></button>
      {done ? null : <canvas ref={dust} className="scr-d" aria-hidden />}
    </div>
  );
}
