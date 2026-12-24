"use client";

/*
  Shelf: a row of cards of which one is open. Pull it, and the card you leave closes at exactly the speed at which the
  next one opens; titles swing from standing to lying under your hand. Self-contained: React only.
*/

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type ShelfItem = { id: string; title: string; color: string; ink?: string; content?: ReactNode; /** Fills the card behind the words. */ back?: ReactNode };

export type ShelfProps = {
  items: ShelfItem[];
  label: string;
  defaultOpen?: number;
  onOpen?: (index: number) => void;
  height?: number;
  /** Width of the open card, which grows when there is room, and of a closed one, in pixels. */
  wide?: number;
  narrow?: number;
  gap?: number;
  radius?: number;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.shf{position:relative;width:100%;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;font-size:17px;line-height:1.4}
.shf[data-held=true]{cursor:grabbing}
.shf-card{position:absolute;left:0;top:0;height:100%;overflow:hidden;will-change:transform,width}
.shf-in{position:absolute;left:0;top:0;height:100%;box-sizing:border-box}
.shf-title{position:absolute;left:0;top:0;margin:0;font-size:clamp(27px,7.4vw,36px);line-height:44px;font-weight:600;letter-spacing:-.035em;white-space:nowrap;transform-origin:0 0;pointer-events:none}
.shf-body{position:absolute;left:26px;right:26px;bottom:26px;opacity:calc(var(--o)*2.6 - 1.6);transform:translateY(calc((1 - var(--o))*34px))}
.shf-hit{position:absolute;inset:0;width:100%;border:0;padding:0;background:none;cursor:pointer;border-radius:inherit;-webkit-tap-highlight-color:transparent}
.shf{outline:0}
.shf:focus-visible .shf-card[data-open=true]{outline:3px solid currentColor;outline-offset:-7px}
`;

export function Shelf({ items, label, defaultOpen = 0, onOpen, height = 460, wide = 520, narrow = 92, gap = 10, radius = 28, className, style }: ShelfProps) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const at = useRef(defaultOpen); // where the row is, between two cards as well
  const goal = useRef(defaultOpen);
  const speed = useRef(0);
  const raf = useRef(0);
  const last = useRef(0);
  const hand = useRef<{ x: number; at: number; id: number; moved: boolean; v: number; t: number; px: number } | null>(null);
  const passed = useRef(false);
  const size = useRef(wide);
  const n = items.length;

  const paint = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const vw = el.clientWidth;
    const thin = Math.min(narrow, vw * 0.19);
    // With room to spare, the open card takes it.
    const big = Math.max(Math.min(wide, vw - thin - gap), vw - (n - 1) * (thin + gap));
    size.current = big;
    // Pulled past the end, the row gives a little.
    const p = Math.max(0, Math.min(n - 1, at.current));
    const over = at.current - p;
    const total = (n - 1) * (thin + gap) + big;
    let x = -Math.min(p * (thin + gap), Math.max(0, total - vw)) - over * 70;
    el.querySelectorAll<HTMLElement>(".shf-card").forEach((c, i) => {
      const o = Math.max(0, 1 - Math.abs(i - p));
      const w = thin + (big - thin) * o;
      c.style.width = `${w}px`;
      c.style.transform = `translateX(${x}px)`;
      c.style.setProperty("--o", o.toFixed(4));
      (c.querySelector(".shf-in") as HTMLElement).style.width = `${big}px`;
      const k = 0.66 + 0.34 * o;
      const h = el.clientHeight;
      const [cx, cy] = [(thin - 44 * k) / 2, h - 24];
      (c.querySelector(".shf-title") as HTMLElement).style.transform = `translate(${cx + (26 - cx) * o}px, ${cy + (22 - cy) * o}px) rotate(${-90 * (1 - o)}deg) scale(${k})`;
      x += w + gap;
    });
  }, [n, narrow, wide, gap]);

  const run = useCallback(
    (t: number) => {
      const dt = Math.min(0.032, (t - last.current) / 1000 || 0.016);
      last.current = t;
      if (!hand.current) {
        const far = goal.current - at.current;
        speed.current += (far * 150 - speed.current * 21) * dt;
        at.current += speed.current * dt;
        if (Math.abs(far) < 0.0006 && Math.abs(speed.current) < 0.01) {
          at.current = goal.current;
          paint();
          raf.current = 0;
          return;
        }
      }
      paint();
      raf.current = requestAnimationFrame(run);
    },
    [paint],
  );
  const wake = () => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(run);
  };
  const go = (i: number) => {
    const to = Math.max(0, Math.min(n - 1, i));
    goal.current = to;
    if (to !== open) {
      setOpen(to);
      onOpen?.(to);
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      at.current = to;
      speed.current = 0;
      paint();
    } else wake();
  };
  const goRef = useRef(go);
  useEffect(() => void (goRef.current = go));

  useLayoutEffect(() => {
    paint();
    const ro = new ResizeObserver(paint);
    if (root.current) ro.observe(root.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [paint]);

  // A sideways swipe on a trackpad.
  useEffect(() => {
    const el = root.current;
    let sum = 0;
    let rest: ReturnType<typeof setTimeout>;
    let wait = 0;
    const on = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      clearTimeout(rest);
      rest = setTimeout(() => (sum = 0), 120);
      sum += e.deltaX;
      if (Math.abs(sum) < 50 || e.timeStamp < wait) return;
      goRef.current(goal.current + Math.sign(sum));
      sum = 0;
      wait = e.timeStamp + 260;
    };
    el?.addEventListener("wheel", on, { passive: false });
    return () => {
      clearTimeout(rest);
      el?.removeEventListener("wheel", on);
    };
  }, []);

  const up = (e: React.PointerEvent) => {
    const h = hand.current;
    if (!h || h.id !== e.pointerId) return;
    hand.current = null;
    if (root.current) root.current.dataset.held = "false";
    if (!h.moved) return;
    passed.current = true;
    setTimeout(() => (passed.current = false));
    const v = e.timeStamp - h.t > 90 ? 0 : h.v;
    speed.current = v * 1000;
    const start = Math.round(h.at);
    let to = Math.round(at.current + v * 160);
    // A short flick is enough for the next one.
    if (to === start && Math.abs(at.current - h.at) > 0.12) to = start + Math.sign(at.current - h.at);
    go(to);
  };
  return (
    <div
      ref={root}
      className={`shf ${className ?? ""}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerDown={(e) => {
        if (e.button) return;
        hand.current = { x: e.clientX, at: at.current, id: e.pointerId, moved: false, v: 0, t: e.timeStamp, px: e.clientX };
      }}
      onPointerMove={(e) => {
        const h = hand.current;
        if (!h || h.id !== e.pointerId) return;
        if (!h.moved) {
          if (Math.abs(e.clientX - h.x) < 6) return;
          h.moved = true;
          h.x = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.dataset.held = "true";
          wake();
        }
        const one = size.current * 0.72;
        let p = h.at - (e.clientX - h.x) / one;
        const lim = Math.max(0, Math.min(n - 1, p));
        p = lim + (p - lim) * 0.45;
        const dt = Math.max(1, e.timeStamp - h.t);
        h.v = h.v * 0.4 + (-(e.clientX - h.px) / one / dt) * 0.6;
        [h.t, h.px] = [e.timeStamp, e.clientX];
        at.current = p;
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={(e) => {
        if (!passed.current) return;
        e.preventDefault();
        e.stopPropagation();
      }}
      onDragStart={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        const to = { ArrowRight: open + 1, ArrowLeft: open - 1, Home: 0, End: n - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        go(to);
      }}
      style={{ height, borderRadius: radius, ...style }}
      tabIndex={0}
    >
      {items.map((t, i) => (
        <section key={t.id} className="shf-card" data-open={i === open} aria-label={t.title} style={{ background: t.color, color: t.ink ?? "#111113", borderRadius: radius, width: i === open ? wide : narrow }}>
          <div className="shf-in">
            {t.back ? <div aria-hidden style={{ position: "absolute", inset: 0 }}>{t.back}</div> : null}
            <h3 className="shf-title">{t.title}</h3>
            <div className="shf-body" inert={i !== open}>{t.content}</div>
          </div>
          {i === open ? null : <button type="button" tabIndex={-1} className="shf-hit" aria-label={`Open: ${t.title}`} onClick={() => go(i)} />}
        </section>
      ))}
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{items[open]?.title}, {open + 1} of {n}</span>
      <style href="aceternal-shelf" precedence="default">{CSS}</style>
    </div>
  );
}
