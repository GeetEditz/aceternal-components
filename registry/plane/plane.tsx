"use client";

/*
  Plane: the page folds itself into a paper plane and flies away, with the next section behind it.
  The folds are the real ones: two corners, then two edges, each turned over along its crease.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type PlaneProps = {
  /** The screen that is folded up. */
  from: ReactNode;
  /** The section behind it. It can be taller than the screen. */
  to: ReactNode;
  /** Colour of the back of the page. */
  back?: string;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  className?: string;
  style?: CSSProperties;
};

type P2 = [number, number];
type Side = { half: P2[]; body1: P2[]; body2: P2[]; flap1: P2[]; rest1: P2[]; flap2: P2[]; over: P2[]; a1: P2; a2: P2; n1: P2; n2: P2 };
type Geo = { W: number; H: number; wide: boolean; sides: [Side, Side] };
type WithInert = HTMLDivElement & { inert: boolean };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const soft = (t: number) => t * t * (3 - 2 * t);

/* The part of a polygon on one side of the line through q with normal n. */
function cut(poly: P2[], q: P2, n: P2, keep: 1 | -1): P2[] {
  const d = poly.map(([x, y]) => ((x - q[0]) * n[0] + (y - q[1]) * n[1]) * keep);
  const out: P2[] = [];
  poly.forEach((a, i) => {
    const j = (i + 1) % poly.length;
    const b = poly[j]!;
    if (d[i]! >= 0) out.push(a);
    if (d[i]! >= 0 !== d[j]! >= 0) {
      const t = d[i]! / (d[i]! - d[j]!);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
}
const mirror = ([x, y]: P2, q: P2, n: P2): P2 => {
  const d = (x - q[0]) * n[0] + (y - q[1]) * n[1];
  return [x - 2 * d * n[0], y - 2 * d * n[1]];
};
/* Turning a flap over its crease, seen from straight above: k goes from 1 (flat) to -1 (turned over). */
const turn = (q: P2, n: P2, k: number) => {
  const m = k - 1;
  const [a, b, c, d] = [1 + m * n[0] * n[0], m * n[0] * n[1], m * n[0] * n[1], 1 + m * n[1] * n[1]];
  return `matrix(${a}, ${b}, ${c}, ${d}, ${q[0] - a * q[0] - c * q[1]}, ${q[1] - b * q[0] - d * q[1]})`;
};
const clip = (poly: P2[]) => (poly.length > 2 ? `polygon(${poly.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(",")})` : "polygon(0 0)");

/* The sheet lies along the longer side of the screen, with its nose in the middle of a short side. */
function plan(W: number, H: number): Geo {
  const wide = W >= H;
  const L = wide ? W : H;
  const B = wide ? H : W;
  const at = (u: number, v: number): P2 => (wide ? [u, B / 2 + v] : [B / 2 + v, L - u]);
  const nose = at(L, 0);
  const side = (s: 1 | -1): Side => {
    const normal = (deg: number): P2 => {
      const a = (deg * Math.PI) / 180;
      const o = at(0, 0);
      const e = at(Math.sin(a), s * Math.cos(a));
      return [e[0] - o[0], e[1] - o[1]];
    };
    const n1 = normal(45);
    const n2 = normal(22.5);
    const half = [at(0, 0), at(L, 0), at(L, (s * B) / 2), at(0, (s * B) / 2)];
    const body1 = cut(half, nose, n1, -1);
    const flap1 = cut(half, nose, n1, 1);
    const body2 = cut(body1, nose, n2, -1);
    const flap2 = cut(body1, nose, n2, 1);
    // Once turned over, the first flap lies across the second crease: one part stays, the other turns again.
    const turned = flap1.map((p) => mirror(p, nose, n1));
    const over = cut(turned, nose, n2, 1);
    const rest1 = cut(turned, nose, n2, -1).map((p) => mirror(p, nose, n1));
    return { half, body1, body2, flap1, rest1, flap2, over, a1: nose, a2: nose, n1, n2 };
  };
  return { W, H, wide, sides: [side(-1), side(1)] };
}

export function Plane({ from, to, back = "#fff8ee", length = 2.6, className, style }: PlaneProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const flat = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const parts = useRef<Record<string, HTMLDivElement | null>>({});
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
    return () => ro.disconnect();
  }, [still]);

  useEffect(() => {
    const st = stage.current;
    const rt = root.current;
    if (still || !st || !rt) return;
    let raf = 0;
    let geo: Geo | null = null;

    const draw = () => {
      raf = 0;
      if (!geo) return;
      const { W, H, wide, sides } = geo;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const lift = soft(clamp(p / 0.12));
      const f1 = soft(clamp((p - 0.12) / 0.18));
      const f2 = soft(clamp((p - 0.32) / 0.18));
      const tilt = soft(clamp((p - 0.5) / 0.12)); // the wings open and it banks
      const fly = clamp((p - 0.62) / 0.34);

      sides.forEach((g, i) => {
        const el = (name: string) => parts.current[`${name}${i}`];
        const k1 = Math.cos(Math.PI * f1);
        const k2 = Math.cos(Math.PI * f2);
        const body = el("body");
        if (body) body.style.clipPath = clip(f2 > 0 ? g.body2 : f1 > 0 ? g.body1 : g.half);
        const show = (name: string, poly: P2[] | null, move: string, shade = 0) => {
          const e = el(name);
          if (!e) return;
          e.style.display = poly ? "block" : "none";
          if (!poly) return;
          e.style.clipPath = clip(poly);
          e.style.transform = move;
          const dark = e.lastElementChild as HTMLElement | null;
          if (dark) dark.style.opacity = shade.toFixed(3);
        };
        const t1 = turn(g.a1, g.n1, k1);
        const t2 = turn(g.a2, g.n2, k2);
        // First flap: the front of the page until it stands up, then the back of it.
        show("front1", f1 > 0 && k1 > 0 ? g.flap1 : null, t1, 0.35 * (1 - k1));
        show("back1", f1 > 0 && k1 <= 0 ? (f2 > 0 ? g.rest1 : g.flap1) : null, t1, 0.05 + 0.3 * (1 + k1));
        // Second flap: carries the first one with it.
        show("front2", f2 > 0 && k2 > 0 ? g.flap2 : null, t2, 0.35 * (1 - k2));
        show("carry", f2 > 0 && k2 > 0 ? g.over : null, t2, 0.05 + 0.3 * (1 - k2));
        show("back2", f2 > 0 && k2 <= 0 ? g.flap2 : null, t2, 0.13 + 0.25 * (1 + k2));
        // Each wing narrows a little as the plane banks, one more than the other.
        const wing = el("wing");
        const narrow = 1 - tilt * (i ? 0.58 : 0.18);
        if (wing) wing.style.transform = wide ? `scaleY(${narrow})` : `scaleX(${narrow})`;
        if (wing) wing.style.filter = i && tilt > 0 ? `brightness(${1 - 0.2 * tilt})` : "none";
      });

      // It drops back a little, then goes: faster and faster, up and past the reader.
      const back2 = Math.sin(Math.PI * clamp(fly / 0.4)) * 0.09;
      const go = clamp((fly - 0.22) / 0.78) ** 2.1;
      const size = (1 - 0.3 * lift) * (1 - 0.32 * tilt) * (1 + 1.1 * go);
      const dir = wide ? 1 : 0.42;
      const x = W * dir * (-back2 + 1.55 * go);
      const y = H * (wide ? 0.05 * tilt + back2 * 0.7 - 1.05 * go : 0.04 * tilt + back2 - 1.7 * go);
      const angle = (wide ? -1 : 1) * (16 * tilt - 10 * Math.sin(Math.PI * clamp(fly / 0.5)) + 14 * go);
      if (sheet.current) {
        sheet.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg) scale(${size.toFixed(4)})`;
        sheet.current.style.display = p <= 0.001 || p >= 0.97 ? "none" : "block";
      }
      if (flat.current) flat.current.style.display = p <= 0.001 ? "block" : "none";
      if (toEl.current) (toEl.current as WithInert).inert = p < 0.8;
      if (scroller.current) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;
    };
    const build = () => {
      if (!st.clientWidth || !st.clientHeight) return;
      geo = plan(st.clientWidth, st.clientHeight);
      draw();
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(st);
    addEventListener("scroll", kick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", kick);
    };
  }, [still, length, toHeight]);

  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ height: "100vh" }}>{from}</div>
        <div>{to}</div>
      </div>
    );

  const fill: CSSProperties = { position: "absolute", inset: 0, transition: "none" };
  const part = (name: string, i: number, content: ReactNode) => (
    <div
      ref={(el) => {
        parts.current[`${name}${i}`] = el;
      }}
      style={{ ...fill, transformOrigin: "0 0" }}
    >
      {content}
      <div style={{ ...fill, background: "#000", opacity: 0 }} />
    </div>
  );
  const plain = <div style={{ ...fill, background: back }} />;

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", transition: "none" }}>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden", transition: "none" }}>
          <div ref={scroller} style={{ transition: "none" }}>
            {to}
          </div>
        </div>
        <div ref={flat} style={fill}>
          {from}
        </div>
        <div ref={sheet} aria-hidden inert style={{ ...fill, display: "none", willChange: "transform" }}>
          {[0, 1].map((i) => (
            <div
              key={i}
              ref={(el) => {
                parts.current[`wing${i}`] = el;
              }}
              style={fill}
            >
              {part("body", i, from)}
              {part("front1", i, from)}
              {part("back1", i, plain)}
              {part("front2", i, from)}
              {part("carry", i, plain)}
              {part("back2", i, plain)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
