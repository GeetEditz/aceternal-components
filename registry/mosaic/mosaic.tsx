"use client";

/*
  Mosaic: a page transition made of tiles. A wave of tiles grows out from the middle until the screen you
  are leaving is covered, then the tiles shrink away from the middle again, opening onto the next section.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type MosaicProps = {
  /** The screen you leave. It is pinned while the tiles cover it. */
  from: ReactNode;
  /** The section you arrive in. It can be taller than the screen. */
  to: ReactNode;
  /** Tiles across the screen. */
  cols?: number;
  /** Square tiles meet edge to edge; circles overlap into a bubbled wave. */
  shape?: "square" | "circle";
  /** Two tile colours, used in a chequer. */
  colors?: [string, string];
  /** Where the wave starts, as fractions of the screen. Default: the middle. */
  origin?: [number, number];
  /** How much scrolling the transition takes, in screen heights. */
  length?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function Mosaic({ from, to, cols = 9, shape = "square", colors = ["#161616", "#202020"], origin = [0.5, 0.5], length = 1.1, className, style }: MosaicProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fromEl = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const cell = useRef<(HTMLDivElement | null)[]>([]);
  const delays = useRef<number[]>([]);
  const [grid, setGrid] = useState<{ size: number; rows: number; top: number } | null>(null);
  const [toHeight, setToHeight] = useState(0);
  const [still, setStill] = useState(false);
  const circle = shape === "circle";
  const cover = circle ? 1.5 : 1.03;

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
    if (still || !st) return;
    const measure = () => {
      const size = st.clientWidth / cols;
      const rows = Math.ceil(st.clientHeight / size) + 1;
      setGrid({ size, rows, top: (st.clientHeight - rows * size) / 2 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    return () => ro.disconnect();
  }, [still, cols]);

  useEffect(() => {
    const st = stage.current;
    const rt = root.current;
    if (still || !st || !rt || !grid) return;
    let raf = 0;
    const W = st.clientWidth;
    const H = st.clientHeight;
    const oy = grid.top;
    const far = Math.max(Math.hypot(origin[0] * W, origin[1] * H), Math.hypot((1 - origin[0]) * W, origin[1] * H), Math.hypot(origin[0] * W, (1 - origin[1]) * H), Math.hypot((1 - origin[0]) * W, (1 - origin[1]) * H));
    delays.current = [];
    for (let r = 0; r < grid.rows; r++)
      for (let c = 0; c < cols; c++) delays.current.push((Math.hypot((c + 0.5) * grid.size - origin[0] * W, oy + (r + 0.5) * grid.size - origin[1] * H) / far) * 0.5);

    const draw = () => {
      raf = 0;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const closing = p < 0.5;
      const q = closing ? p * 2 : (p - 0.5) * 2;
      for (let i = 0; i < delays.current.length; i++) {
        const el = cell.current[i];
        if (!el) continue;
        const t = ease(clamp((q - delays.current[i]!) / 0.5));
        el.style.transform = `scale(${(closing ? t : 1 - t) * cover})`;
      }
      const arrived = p >= 0.5;
      if (fromEl.current) {
        fromEl.current.style.visibility = arrived ? "hidden" : "visible";
        (fromEl.current as HTMLDivElement & { inert: boolean }).inert = arrived;
      }
      if (toEl.current) {
        toEl.current.style.visibility = arrived ? "visible" : "hidden";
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
  }, [still, grid, cols, length, origin, cover, toHeight]);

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
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden", visibility: "hidden" }}>
          <div ref={scroller} style={{ willChange: "transform", transition: "none" }}>
            {to}
          </div>
        </div>
        {grid ? (
          <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: grid.top, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: `${grid.size}px`, pointerEvents: "none" }}>
            {Array.from({ length: grid.rows * cols }, (_, i) => {
              const r = Math.floor(i / cols);
              const c = i % cols;
              return <div key={i} ref={(el) => void (cell.current[i] = el)} style={{ background: colors[(r + c) % 2], borderRadius: circle ? "50%" : 0, transform: "scale(0)", willChange: "transform", transition: "none" }} />;
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
