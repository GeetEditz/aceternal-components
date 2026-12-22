"use client";

/*
  Stairs: a page transition with a stepped edge. Columns of the next section rise one after another to
  form a staircase that climbs across the screen, each step capped with a bar of colour, until the next
  section fills it. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type StairsProps = {
  /** The screen you leave. It is pinned while the stairs climb over it. */
  from: ReactNode;
  /** The section you arrive in. It can be taller than the screen. */
  to: ReactNode;
  /** How many steps. */
  steps?: number;
  /** The corner the climb starts from. */
  corner?: "bl" | "br" | "tl" | "tr";
  /** Colour of the cap on each step. */
  accent?: string;
  /** Thickness of the cap, in px. */
  cap?: number;
  /** How far apart the steps start, from 0 (all together) to 1 (one at a time). */
  spread?: number;
  /** How much scrolling the climb takes, in screen heights. */
  length?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function Stairs({ from, to, steps = 8, corner = "bl", accent = "#ff5b37", cap = 10, spread = 0.7, length = 1, className, style }: StairsProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fromEl = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const rect = useRef<(SVGRectElement | null)[]>([]);
  const [toHeight, setToHeight] = useState(0);
  const [still, setStill] = useState(false);
  const n = Math.max(2, Math.round(steps));

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setStill(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setToHeight(el.offsetHeight));
    ro.observe(el);
    setToHeight(el.offsetHeight);
    return () => ro.disconnect();
  }, [still]);

  useEffect(() => {
    const st = stage.current;
    const rt = root.current;
    if (still || !st || !rt) return;
    let raf = 0;
    const right = corner === "br" || corner === "tr";
    const bottom = corner === "bl" || corner === "br";

    const draw = () => {
      raf = 0;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const w = W / n;
      const gap = (spread * 0.9) / (n - 1);
      const span = 1 - spread * 0.9;
      const top: number[] = [];
      for (let j = 0; j < n; j++) {
        const rank = right ? n - 1 - j : j;
        const t = ease(clamp((p - rank * gap) / span));
        // The height of the revealed column, measured from the baseline edge.
        top.push(H * t);
      }
      // The revealed part of the next section: the columns, as one stepped shape.
      const pts: string[] = [];
      for (let j = 0; j < n; j++) {
        const x0 = Math.floor(j * w);
        const x1 = Math.ceil((j + 1) * w);
        const y = bottom ? H - top[j]! : top[j]!;
        pts.push(`${x0}px ${y}px`, `${x1}px ${y}px`);
      }
      const base = bottom ? H : 0;
      const poly = `polygon(0px ${base}px, ${pts.join(",")}, ${W}px ${base}px)`;
      if (toEl.current) {
        toEl.current.style.clipPath = poly;
        (toEl.current as HTMLDivElement & { inert: boolean }).inert = p < 0.9;
      }
      if (fromEl.current) {
        fromEl.current.style.visibility = p >= 1 ? "hidden" : "visible";
        (fromEl.current as HTMLDivElement & { inert: boolean }).inert = p >= 0.9;
      }
      for (let j = 0; j < n; j++) {
        const r = rect.current[j];
        if (!r) continue;
        const h = top[j]!;
        const show = h > 0.5 && h < H - 0.5;
        // The cap sits on the outer side of the step's edge, over the screen being covered.
        r.setAttribute("x", String(Math.floor(j * w)));
        r.setAttribute("width", String(Math.ceil(w) + 1));
        r.setAttribute("y", String(bottom ? H - h - cap : h));
        r.setAttribute("height", show ? String(cap) : "0");
      }
      if (scroller.current) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
    };
  }, [still, n, corner, cap, spread, length, toHeight]);

  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ minHeight: "100vh" }}>{from}</div>
        <div>{to}</div>
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", transition: "none" }}>
        <div ref={fromEl} style={{ position: "absolute", inset: 0 }}>
          {from}
        </div>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: "polygon(0 0)" }}>
          <div ref={scroller} style={{ willChange: "transform", transition: "none" }}>
            {to}
          </div>
        </div>
        <svg aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {Array.from({ length: n }, (_, j) => (
            <rect key={j} ref={(el) => void (rect.current[j] = el)} fill={accent} height={0} />
          ))}
        </svg>
      </div>
    </div>
  );
}
