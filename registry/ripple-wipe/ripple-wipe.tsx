"use client";

/*
  RippleWipe: a page transition that spreads like a ripple. As you scroll, a disc rises from the bottom
  edge and rings follow it, one band behind the next, until the innermost circle, a window onto the
  next section, grows to fill the screen. Then that section scrolls on as normal.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type RippleWipeProps = {
  /** The screen you leave. It is pinned while the ripple spreads. */
  from: ReactNode;
  /** The section you arrive in. It can be taller than the screen and scrolls on after the ripple. */
  to: ReactNode;
  /** Ring colours, outermost first. The window onto `to` sits inside the last one. */
  rings?: string[];
  /** How much scrolling the ripple takes, in screen heights. */
  length?: number;
  /** Where the ripple starts, as a fraction of the screen height from the top. 1.03 is just below the bottom edge; 0.5 is the middle. */
  origin?: number;
  /** Width of a band, as a fraction of the screen width. */
  band?: number;
  className?: string;
  style?: CSSProperties;
};

const DEFAULT_RINGS = ["#141414", "#f3c9a5", "#fff8ee", "#7c2d1c", "#f3c9a5", "#ff5b37"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function RippleWipe({ from, to, rings = DEFAULT_RINGS, length = 0.65, origin = 1.03, band = 0.062, className, style }: RippleWipeProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const disc = useRef<(HTMLDivElement | null)[]>([]);
  const window_ = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const fromEl = useRef<HTMLDivElement>(null);
  const [toHeight, setToHeight] = useState(0);
  const [still, setStill] = useState(false);
  const n = rings.length;
  const key = rings.join();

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
      const cx = W / 2;
      const cy = H * origin;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);

      // The ripple has to end covering the whole screen, from wherever it started.
      const cover = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 4;
      const b0 = band * W;
      const b1 = cover * 0.22;
      const b = b0 + (b1 - b0) * p ** 4;
      const s1 = cover + n * b1;
      // Outer radius: sprouts quickly, climbs steadily, then accelerates until the window clears the corners.
      const sprout = 0.14 * W * smooth(clamp(p / 0.08));
      const outer = sprout + (s1 - 0.14 * W) * (0.33 * p + 0.67 * p ** 3);
      const radius = (k: number) => Math.max(0, outer - k * b);

      for (let k = 0; k < n; k++) {
        const el = disc.current[k];
        if (!el) continue;
        const r = radius(k);
        el.style.width = el.style.height = `${r * 2}px`;
        el.style.transform = `translate(${cx - r}px, ${cy - r}px)`;
        el.style.visibility = r > 0.5 ? "visible" : "hidden";
      }
      // On the last frame the window is certain to cover everything.
      const rw = p >= 1 ? cover * 1.5 : radius(n);
      if (window_.current) window_.current.style.clipPath = p >= 1 ? "none" : `circle(${rw}px at ${cx}px ${cy}px)`;
      if (scroller.current) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;

      // Only the layer you can see takes part in the page.
      const arrived = p > 0.55;
      if (fromEl.current) (fromEl.current as HTMLDivElement & { inert: boolean }).inert = arrived;
      if (window_.current) (window_.current as HTMLDivElement & { inert: boolean }).inert = !arrived;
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
  }, [still, n, key, length, origin, band, toHeight]);

  // With reduced motion there is no ripple: one section follows the other.
  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ minHeight: "100vh" }}>{from}</div>
        <div>{to}</div>
      </div>
    );

  const A = length;
  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${A * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", transition: "none" }}>
        <div ref={fromEl} style={{ position: "absolute", inset: 0 }}>
          {from}
        </div>
        {rings.map((color, k) => (
          <div key={k} ref={(el) => void (disc.current[k] = el)} aria-hidden style={{ position: "absolute", left: 0, top: 0, borderRadius: "50%", background: color, visibility: "hidden", willChange: "transform, width, height", transition: "none" }} />
        ))}
        <div ref={window_} style={{ position: "absolute", inset: 0, clipPath: "circle(0px at 50% 100%)", transition: "none" }}>
          <div ref={scroller} style={{ willChange: "transform", transition: "none" }}>
            {to}
          </div>
        </div>
      </div>
    </div>
  );
}
