"use client";

/*
  Iris: a page transition built like a camera aperture. As you scroll, the blades close on the screen
  you are leaving, turn, and open again onto the next section, which then scrolls on as normal.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type IrisProps = {
  /** The screen you leave. It is pinned while the blades close. */
  from: ReactNode;
  /** The section you arrive in. It can be taller than the screen. */
  to: ReactNode;
  /** How many blades. */
  blades?: number;
  /** How much scrolling the transition takes, in screen heights. */
  length?: number;
  /** Two blade colours, used in turn. */
  colors?: [string, string];
  /** Colour of the lines where blades overlap. */
  seam?: string;
  /** Degrees the blades turn through the whole transition. */
  turn?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function Iris({ from, to, blades = 6, length = 0.9, colors = ["#161616", "#222222"], seam = "rgba(255,255,255,.14)", turn = 70, className, style }: IrisProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const poly = useRef<(SVGPolygonElement | null)[]>([]);
  const fromEl = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [toHeight, setToHeight] = useState(0);
  const [still, setStill] = useState(false);
  const n = Math.max(3, Math.round(blades));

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

    const draw = () => {
      raf = 0;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const half = Math.hypot(W, H) / 2;
      const rMax = half / Math.cos(Math.PI / n) + 8;
      // Close, hold a moment, open.
      const r = p < 0.46 ? rMax * (1 - ease(p / 0.46)) : p < 0.54 ? 0 : rMax * ease((p - 0.54) / 0.46);
      const phi0 = (-90 + turn * p) * (Math.PI / 180);
      const cx = W / 2;
      const cy = H / 2;
      const L = half * 4;

      for (let j = 0; j < n; j++) {
        const el = poly.current[j];
        if (!el) continue;
        // Blade j lies outside one side of the opening, and runs on past its corner.
        const a0 = phi0 + (j * 2 * Math.PI) / n;
        const am = phi0 + ((j + 0.5) * 2 * Math.PI) / n;
        const vx = cx + r * Math.cos(a0);
        const vy = cy + r * Math.sin(a0);
        const tx = -Math.sin(am);
        const ty = Math.cos(am);
        const nx = Math.cos(am);
        const ny = Math.sin(am);
        el.setAttribute("points", `${vx},${vy} ${vx + tx * L},${vy + ty * L} ${vx + tx * L + nx * L},${vy + ty * L + ny * L} ${vx + nx * L},${vy + ny * L}`);
      }

      // The screen behind the opening changes while the blades are shut.
      // Both are hidden at the instant the blades meet, so no pinhole of either shows through.
      const arrived = p >= 0.5;
      const shut = r < 2;
      if (fromEl.current) {
        fromEl.current.style.visibility = arrived || shut ? "hidden" : "visible";
        (fromEl.current as HTMLDivElement & { inert: boolean }).inert = arrived;
      }
      if (toEl.current) {
        toEl.current.style.visibility = arrived && !shut ? "visible" : "hidden";
        (toEl.current as HTMLDivElement & { inert: boolean }).inert = !arrived;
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
  }, [still, n, length, turn, toHeight]);

  // With reduced motion there are no blades: one section follows the other.
  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ minHeight: "100vh" }}>{from}</div>
        <div>{to}</div>
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", background: colors[0], transition: "none" }}>
        <div ref={fromEl} style={{ position: "absolute", inset: 0 }}>
          {from}
        </div>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden", visibility: "hidden" }}>
          <div ref={scroller} style={{ willChange: "transform", transition: "none" }}>
            {to}
          </div>
        </div>
        <svg aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {Array.from({ length: n }, (_, j) => (
            <polygon key={j} ref={(el) => void (poly.current[j] = el)} fill={colors[j % 2]} stroke={seam} strokeWidth={1} />
          ))}
        </svg>
      </div>
    </div>
  );
}
