"use client";

/*
  Peel: a page transition that folds the screen back like the corner of a sheet of paper. As you scroll, a
  straight fold sweeps diagonally across the screen you are leaving, the paper turns over to show its back,
  and the next section is revealed underneath. Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type PeelProps = {
  /** The screen you leave. It is pinned while it peels away. */
  from: ReactNode;
  /** The section you arrive in. It can be taller than the screen. */
  to: ReactNode;
  /** The corner the paper is lifted from. */
  corner?: "br" | "bl" | "tr" | "tl";
  /** Colour of the back of the paper. */
  back?: string;
  /** Strength of the shadows, from 0 to 1. */
  shadow?: number;
  /** How much scrolling the peel takes, in screen heights. */
  length?: number;
  className?: string;
  style?: CSSProperties;
};

type Pt = [number, number];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/* Keep the part of a polygon where nx*x + ny*y <= c. */
function clip(poly: Pt[], nx: number, ny: number, c: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const da = nx * a[0] + ny * a[1] - c;
    const db = nx * b[0] + ny * b[1] - c;
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}
const pts = (p: Pt[]) => p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");

export function Peel({ from, to, corner = "br", back = "#e9e3d6", shadow = 0.4, length = 1, className, style }: PeelProps) {
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fromEl = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const flap = useRef<SVGPolygonElement>(null);
  const flapShade = useRef<SVGPolygonElement>(null);
  const under = useRef<SVGPolygonElement>(null);
  const cast = useRef<SVGPolygonElement>(null);
  const g = useRef<{ flap: SVGLinearGradientElement | null; under: SVGLinearGradientElement | null; cast: SVGLinearGradientElement | null }>({ flap: null, under: null, cast: null });
  const [toHeight, setToHeight] = useState(0);
  const [still, setStill] = useState(false);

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
    const set = (el: Element | null, a: string, v: string) => el?.setAttribute(a, v);

    const draw = () => {
      raf = 0;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const e = ease(p);

      // The fold runs square to the diagonal, from the lifted corner C towards the far corner O.
      const right = corner === "br" || corner === "tr";
      const bottom = corner === "br" || corner === "bl";
      const C: Pt = [right ? W : 0, bottom ? H : 0];
      const O: Pt = [right ? 0 : W, bottom ? 0 : H];
      const D = Math.hypot(W, H);
      const nx = (C[0] - O[0]) / D;
      const ny = (C[1] - O[1]) / D;
      const base = nx * O[0] + ny * O[1];
      const f = D * (1 - e);
      const c = base + f; // the fold: nx*x + ny*y = c
      const rect: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]];
      const kept = clip(rect, nx, ny, c);
      const lifted = clip(rect, -nx, -ny, -c);
      const Pf: Pt = [O[0] + nx * f, O[1] + ny * f];

      if (fromEl.current) {
        fromEl.current.style.clipPath = kept.length > 2 ? `polygon(${kept.map((q) => `${q[0]}px ${q[1]}px`).join(",")})` : "polygon(0 0)";
        fromEl.current.style.visibility = kept.length > 2 ? "visible" : "hidden";
        (fromEl.current as HTMLDivElement & { inert: boolean }).inert = p >= 0.9;
      }
      if (toEl.current) (toEl.current as HTMLDivElement & { inert: boolean }).inert = p < 0.9;

      // The turned-over paper: the lifted corner, reflected in the fold.
      const mirror = lifted.map((q): Pt => {
        const d = nx * q[0] + ny * q[1] - c;
        return [q[0] - 2 * d * nx, q[1] - 2 * d * ny];
      });
      const show = lifted.length > 2 && p > 0.001 && p < 0.999;
      const flapPts = show ? pts(mirror) : "";
      set(flap.current, "points", flapPts);
      set(flapShade.current, "points", flapPts);
      // Shade the paper along its length: dark at the fold, light at the far edge.
      const depth = Math.max(8, D - f);
      const lg = g.current.flap;
      if (lg) {
        set(lg, "x1", String(Pf[0]));
        set(lg, "y1", String(Pf[1]));
        set(lg, "x2", String(Pf[0] - nx * depth));
        set(lg, "y2", String(Pf[1] - ny * depth));
      }
      // The paper's shadow on the page beneath it and on the section revealed below the fold.
      const band = 120;
      const keptBand = clip(kept, -nx, -ny, -(c - band));
      const liftedBand = clip(lifted, nx, ny, c + band);
      set(cast.current, "points", show && keptBand.length > 2 ? pts(keptBand) : "");
      set(under.current, "points", show && liftedBand.length > 2 ? pts(liftedBand) : "");
      const cg = g.current.cast;
      if (cg) {
        set(cg, "x1", String(Pf[0]));
        set(cg, "y1", String(Pf[1]));
        set(cg, "x2", String(Pf[0] - nx * band));
        set(cg, "y2", String(Pf[1] - ny * band));
      }
      const ug = g.current.under;
      if (ug) {
        set(ug, "x1", String(Pf[0]));
        set(ug, "y1", String(Pf[1]));
        set(ug, "x2", String(Pf[0] + nx * band));
        set(ug, "y2", String(Pf[1] + ny * band));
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
  }, [still, corner, length, toHeight]);

  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ minHeight: "100vh" }}>{from}</div>
        <div>{to}</div>
      </div>
    );

  const sh = clamp(shadow);
  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", transition: "none" }}>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div ref={scroller} style={{ willChange: "transform", transition: "none" }}>
            {to}
          </div>
        </div>
        <div ref={fromEl} style={{ position: "absolute", inset: 0, transition: "none" }}>
          {from}
        </div>
        <svg aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <defs>
            <linearGradient id={`pf-${uid}`} ref={(el) => void (g.current.flap = el)} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#000" stopOpacity={0.3 * sh + 0.1} />
              <stop offset="0.35" stopColor="#000" stopOpacity={0} />
              <stop offset="1" stopColor="#fff" stopOpacity={0.35} />
            </linearGradient>
            <linearGradient id={`pc-${uid}`} ref={(el) => void (g.current.cast = el)} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#000" stopOpacity={0.55 * sh} />
              <stop offset="1" stopColor="#000" stopOpacity={0} />
            </linearGradient>
            <linearGradient id={`pu-${uid}`} ref={(el) => void (g.current.under = el)} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#000" stopOpacity={0.45 * sh} />
              <stop offset="1" stopColor="#000" stopOpacity={0} />
            </linearGradient>
          </defs>
          <polygon ref={under} fill={`url(#pu-${uid})`} />
          <polygon ref={cast} fill={`url(#pc-${uid})`} />
          <polygon ref={flap} fill={back} />
          <polygon ref={flapShade} fill={`url(#pf-${uid})`} />
        </svg>
      </div>
    </div>
  );
}
