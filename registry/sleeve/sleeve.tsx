"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer, type ReactNode } from "react";

/*
  Sleeve: a record in its cover. Pull it out by hand, flick it or press it, and it comes up to speed like a real one;
  push it back and it runs down. The light on the grooves stays where the lamp is while the record turns under it.
  React only.
*/

export type SleeveProps = {
  /** The front of the cover: a picture or anything else, square. */
  cover: ReactNode;
  /** The round paper in the middle of the record. Turns with it. */
  label?: ReactNode;
  /** Side of the cover, in px. It gets smaller when there is less room. */
  size?: number;
  /** Colour of the record. */
  vinyl?: string;
  /** Turns per minute. */
  speed?: number;
  /** Out of its cover. Leave it out and it remembers for itself. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Name of the record, read out by screen readers. */
  title?: string;
  className?: string;
  style?: CSSProperties;
};

/** How far it comes out, as a share of the cover. */
const OUT = 0.56;
const CSS = `
.slv{position:relative;container-type:inline-size;width:100%;max-width:calc(var(--size)*${1 + OUT});touch-action:pan-y;-webkit-user-select:none;user-select:none}
.slv-b{position:relative;width:${(100 / (1 + OUT)).toFixed(3)}%;aspect-ratio:1;margin:0 auto;cursor:grab;outline:none;will-change:transform;-webkit-tap-highlight-color:transparent}
.slv-b:active{cursor:grabbing}
.slv-b:focus-visible .slv-c{outline:2px solid #2f6bff;outline-offset:4px}
.slv-d{overflow:hidden;position:absolute;inset:2.2%;border-radius:50%;will-change:transform;filter:drop-shadow(0 1.4cqw 1.6cqw #0000003d)}
.slv-t,.slv-t>*{position:absolute;inset:0;border-radius:50%}
.slv-t{will-change:transform}
.slv-g{background:radial-gradient(closest-side,#0000 0 99%,#00000080 100%),repeating-radial-gradient(closest-side,#ffffff12 0 .22%,#0000 .32% .62%,#0000002e .72% .9%),radial-gradient(closest-side,#0000 38%,#0006 38.300% 39.600%,#0000 39.900% 57%,#0005 57.200% 57.900%,#0000 58.100% 76%,#0005 76.200% 76.900%,#0000 77.100%),var(--vinyl)}
.slv-t>.slv-l{inset:31.500%;overflow:hidden;background:#e9e4d8;color:#17171a;box-shadow:0 0 0 .35cqw #00000059}
.slv-l>*{position:absolute!important;inset:0;width:100%;height:100%}
.slv-h{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,#fff0 0 4%,#ffffff42 11%,#fff0 18% 50%,#ffffff2e 60%,#fff0 68%);-webkit-mask:radial-gradient(closest-side,#0000 37.500%,#000 39% 97%,#0000 98%);mask:radial-gradient(closest-side,#0000 37.500%,#000 39% 97%,#0000 98%)}
.slv-o{position:absolute;inset:48.600%;border-radius:50%;background:#0c0c0e;box-shadow:inset 0 .1cqw .2cqw #000,0 0 0 .12cqw #ffffff3d}
.slv-c{position:absolute;inset:0;border-radius:.7cqw;overflow:hidden;box-shadow:0 0 0 .5px #0000002e,0 .5cqw 1.1cqw #0000001f,0 3cqw 5cqw -1.800cqw #00000052}
.slv-c>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.slv-c::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,#0000001f,#ffffff24 .9%,#0000 2.200% 95%,#0000000a 98.500%,#00000026),linear-gradient(125deg,#ffffff24,#fff0 34%);box-shadow:inset 0 0 0 .5px #ffffff2e}
`;

export function Sleeve({ cover, label, size = 380, vinyl = "#141416", speed = 33.3, open, defaultOpen = false, onOpenChange, title = "Record", className, style }: SleeveProps) {
  const body = useRef<HTMLDivElement>(null), disc = useRef<HTMLDivElement>(null), turn = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultOpen);
  const on = open ?? own;
  const go = useRef(on), rpm = useRef(speed), wake = useRef(() => {});
  const s = useRef({ x: on ? 1 : 0, v: 0, a: 0, w: 0, held: false, raf: 0, last: 0 });

  useEffect(() => { go.current = on; rpm.current = speed; wake.current(); }, [on, speed]);

  useEffect(() => {
    const q = s.current, still = matchMedia("(prefers-reduced-motion: reduce)");
    const draw = () => {
      disc.current!.style.transform = `translateX(${(q.x * OUT * 100 / 0.956).toFixed(3)}%)`;
      body.current!.style.transform = `translateX(${(-q.x * OUT * 50).toFixed(3)}%)`;
      turn.current!.style.transform = `rotate(${q.a.toFixed(2)}deg)`;
    };
    const step = (t: number) => {
      const dt = Math.min(0.033, (t - q.last) / 1000 || 0.016), to = go.current ? 1 : 0;
      q.last = t;
      if (!q.held) {
        if (still.matches) { q.x = to; q.v = 0; }
        for (let i = 0; i < 4; i++) { q.v += ((to - q.x) * 130 - q.v * 21) * (dt / 4); q.x += q.v * (dt / 4); }
      }
      // A heavy platter: it takes a moment to come up to speed, and longer to run down.
      const want = go.current && !still.matches ? rpm.current * 6 : 0;
      q.w += (want - q.w) * (1 - Math.exp(-dt * (want ? 2.2 : 1.5)));
      q.a = (q.a + q.w * dt) % 360;
      draw();
      const rest = !q.held && Math.abs(to - q.x) < 0.0004 && Math.abs(q.v) < 0.002 && !want && q.w < 0.4;
      if (rest) { q.x = to; q.v = q.w = 0; draw(); q.raf = 0; } else q.raf = requestAnimationFrame(step);
    };
    wake.current = () => { if (!q.raf) { q.last = performance.now(); q.raf = requestAnimationFrame(step); } };
    draw();
    wake.current();
    return () => { cancelAnimationFrame(q.raf); q.raf = 0; };
  }, []);

  const set = (v: boolean) => { go.current = v; wake.current(); if (v === on) return; setOwn(v); onOpenChange?.(v); };

  const down = (e: RPointer<HTMLDivElement>) => {
    if (e.button) return;
    const q = s.current, el = e.currentTarget, far = el.offsetWidth * OUT, x0 = e.clientX, y0 = e.clientY, from = q.x, id = e.pointerId;
    let moved = false, px = x0, pt = e.timeStamp, v = 0;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      if (!moved) {
        if (Math.hypot(m.clientX - x0, m.clientY - y0) < 5) return;
        moved = true; q.held = true; el.setPointerCapture(id); wake.current();
      }
      const x = from + (m.clientX - x0) / far, dt = Math.max(1, m.timeStamp - pt);
      v = v * 0.6 + ((m.clientX - px) / far / dt) * 1000 * 0.4;
      px = m.clientX; pt = m.timeStamp;
      // Past either end it gives a little and then no more.
      q.x = x < 0 ? -0.08 * (1 - Math.exp(x * 3)) : x > 1 ? 1 + 0.12 * (1 - Math.exp((1 - x) * 3)) : x;
    };
    const up = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]] as const) removeEventListener(n, f);
      q.held = false;
      if (!moved) { if (m.type === "pointerup") set(!go.current); return; }
      q.v = m.timeStamp - pt > 80 ? 0 : Math.max(-9, Math.min(9, v));
      set(q.x + q.v * 0.16 > 0.5);
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const key = (e: KeyboardEvent) => { const v = { ArrowRight: true, ArrowLeft: false, Enter: !on, " ": !on }[e.key]; if (v !== undefined) { e.preventDefault(); set(v); } };

  return (
    <div className={className ? `slv ${className}` : "slv"} style={{ "--size": `${size}px`, "--vinyl": vinyl, ...style } as CSSProperties}>
      <style href="sleeve" precedence="default">{CSS}</style>
      <div ref={body} className="slv-b" role="button" tabIndex={0} aria-pressed={on} aria-label={title} onPointerDown={down} onKeyDown={key} onDragStart={(e) => e.preventDefault()}>
        <div ref={disc} className="slv-d">
          <div ref={turn} className="slv-t"><div className="slv-g" /><div className="slv-l">{label}</div></div>
          <div className="slv-h" /><div className="slv-o" />
        </div>
        <div className="slv-c">{cover}</div>
      </div>
    </div>
  );
}
