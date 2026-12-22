"use client";

/*
  Rip: a page transition that tears the screen open like a sheet of paper. A jagged crack runs down the
  middle, the two halves pull apart with torn white edges, and the next section is underneath.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type RipProps = {
  /** The screen you leave. It is pinned while it tears. */
  from: ReactNode;
  /** The section you arrive in. It can be taller than the screen. */
  to: ReactNode;
  /** Colour of the torn edge, the paper showing under the print. */
  paper?: string;
  /** How rough the tear is. 1 is natural; 0 is a clean cut. */
  roughness?: number;
  /** Changes the shape of the tear. */
  seed?: number;
  /** How much scrolling the tear takes, in screen heights. */
  length?: number;
  className?: string;
  style?: CSSProperties;
};

const N = 56; // points along each edge
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/* A small seeded random number generator, so the same seed always tears the same way. */
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export function Rip({ from, to, paper = "#f6f2ea", roughness = 1, seed = 7, length = 1, className, style }: RipProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fromEl = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const edgeL = useRef<SVGPolygonElement>(null);
  const edgeR = useRef<SVGPolygonElement>(null);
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

    // The shape of the tear: a wandering centre line, a rough edge on each side, and the width of the white fibres.
    const rand = rng(seed);
    const walk: number[] = [];
    let w = 0;
    for (let i = 0; i <= N; i++) {
      w += (rand() - 0.5) * 0.9 - w * 0.12;
      walk.push(w);
    }
    const roughL = Array.from({ length: N + 1 }, () => rand() - 0.5);
    const roughR = Array.from({ length: N + 1 }, () => rand() - 0.5);
    const fibre = Array.from({ length: N + 1 }, () => 4 + rand() * 11);

    const draw = () => {
      raf = 0;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      // The crack runs down the screen first, then the halves pull apart.
      const reach = clamp(p / 0.2) * 1.15;
      const open = ease(clamp((p - 0.08) / 0.92));
      const gmax = W * 0.58 + 60;
      const amp = W * 0.035 * roughness;
      const xl: number[] = [];
      const xr: number[] = [];
      const cl: number[] = [];
      const cr: number[] = [];
      for (let i = 0; i <= N; i++) {
        const y = (i / N) * H;
        const torn = clamp((reach - i / N) / 0.1);
        const g = open * gmax * torn;
        const k = clamp(g / 10);
        const cx = W / 2 + walk[i]! * amp * (0.4 + 0.6 * clamp(open * 3));
        const jl = roughL[i]! * amp * 0.9 * k;
        const jr = roughR[i]! * amp * 0.9 * k;
        const lx = cx - g - jl;
        const rx = cx + g + jr;
        const fw = fibre[i]! * k * roughness;
        xl.push(lx);
        xr.push(rx);
        // Where the print stops, a little short of where the paper does. Before it opens the halves overlap, so there is no seam.
        cl.push(lx - fw + (1 - k) * 1.5);
        cr.push(rx + fw - (1 - k) * 1.5);
        void y;
      }
      const ys = (i: number) => ((i / N) * H).toFixed(1);
      let left = `M0 0`;
      let right = `M${W} 0`;
      for (let i = 0; i <= N; i++) {
        left += `L${cl[i]!.toFixed(1)} ${ys(i)}`;
        right += `L${cr[i]!.toFixed(1)} ${ys(i)}`;
      }
      left += `L0 ${H}Z`;
      right += `L${W} ${H}Z`;
      if (fromEl.current) {
        fromEl.current.style.clipPath = `path("${left} ${right}")`;
        fromEl.current.style.visibility = open >= 1 ? "hidden" : "visible";
        (fromEl.current as HTMLDivElement & { inert: boolean }).inert = p >= 0.5;
      }
      if (toEl.current) (toEl.current as HTMLDivElement & { inert: boolean }).inert = p < 0.5;

      // The white torn edge: the strip between the end of the print and the end of the paper.
      const strip = (a: number[], b: number[]) => {
        let pts = "";
        for (let i = 0; i <= N; i++) pts += `${a[i]!.toFixed(1)},${ys(i)} `;
        for (let i = N; i >= 0; i--) pts += `${b[i]!.toFixed(1)},${ys(i)} `;
        return pts;
      };
      edgeL.current?.setAttribute("points", open > 0 ? strip(cl, xl) : "");
      edgeR.current?.setAttribute("points", open > 0 ? strip(xr, cr) : "");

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
  }, [still, seed, roughness, length, toHeight]);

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
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div ref={scroller} style={{ willChange: "transform", transition: "none" }}>
            {to}
          </div>
        </div>
        <div ref={fromEl} style={{ position: "absolute", inset: 0, transition: "none" }}>
          {from}
        </div>
        <svg aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none", filter: "drop-shadow(0 0 7px rgba(0,0,0,.35))" }}>
          <polygon ref={edgeL} fill={paper} />
          <polygon ref={edgeR} fill={paper} />
        </svg>
      </div>
    </div>
  );
}
