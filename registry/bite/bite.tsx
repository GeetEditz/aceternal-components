"use client";

/*
  Bite: the page gets eaten. Scrolling takes one bite after another out of the screen, starting in a corner,
  with crumbs falling away, until there is nothing left but the next section. Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type BiteProps = {
  /** The screen that is eaten. */
  from: ReactNode;
  /** The section underneath. It can be taller than the screen. */
  to: ReactNode;
  /** Colour of the cut edge and the crumbs, like the inside of a biscuit. */
  crumb?: string;
  /** Thickness of the cut edge, in pixels. */
  depth?: number;
  /** Size of a bite, as a part of the shorter side of the screen. */
  size?: number;
  /** Changes the order and the angles of the bites. */
  seed?: number;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  className?: string;
  style?: CSSProperties;
};

type WithInert = HTMLDivElement & { inert: boolean };
type Mouthful = { x: number; y: number; turn: number; at: number; dx: number; dy: number };
type Plan = { W: number; H: number; R: number; bites: Mouthful[] };
const CRUMBS = 6;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
function rng(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* A bite mark: a circle whose rim is a row of tooth marks. */
const TEETH = 13;
const MARK = (() => {
  const pt = (i: number) => {
    const a = (i / TEETH) * Math.PI * 2;
    return `${Math.cos(a).toFixed(4)} ${Math.sin(a).toFixed(4)}`;
  };
  let d = `M${pt(0)}`;
  for (let i = 1; i <= TEETH; i++) d += `A.27 .27 0 0 1 ${pt(i)}`;
  return `${d}Z`;
})();

/* Where the bites go: close enough together to clear the screen, nearest the top right corner first. */
function plan(W: number, H: number, size: number, seed: number): Plan {
  const rand = rng(seed);
  const R = Math.min(W, H) * clamp(size, 0.18, 0.6);
  const stepX = R * 1.42;
  const stepY = R * 1.22;
  const cols = Math.ceil(W / stepX) + 1;
  const rows = Math.ceil(H / stepY) + 1;
  const all: (Mouthful & { far: number })[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols + (r % 2); c++) {
      const x = W - (c - (r % 2) * 0.5) * stepX + (rand() - 0.5) * R * 0.12;
      const y = r * stepY + (rand() - 0.5) * R * 0.12;
      if (x < -R * 0.98 || y > H + R * 0.98) continue;
      const far = Math.hypot(W - x, y);
      const l = Math.max(1, Math.hypot(W + R - x, -R - y));
      all.push({ x, y, turn: rand() * 360, at: 0, dx: (W + R - x) / l, dy: (-R - y) / l, far: far + rand() * R * 0.9 });
    }
  all.sort((a, b) => a.far - b.far);
  const bites = all.map(({ x, y, turn, dx, dy }, i) => ({ x, y, turn, dx, dy, at: 0.04 + (0.86 * i) / Math.max(1, all.length - 1) }));
  return { W, H, R, bites };
}

export function Bite({ from, to, crumb = "#c98a45", depth = 14, size = 0.42, seed = 5, length = 2.4, className, style }: BiteProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const front = useRef<(SVGPathElement | null)[]>([]);
  const back = useRef<(SVGPathElement | null)[]>([]);
  const bits = useRef<(SVGPathElement | null)[]>([]);
  const [box, setBox] = useState<Plan | null>(null);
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
    if (still || !st) return;
    const ro = new ResizeObserver(() => setBox(plan(st.clientWidth, st.clientHeight, size, seed)));
    ro.observe(st);
    return () => ro.disconnect();
  }, [still, size, seed]);

  useEffect(() => {
    const rt = root.current;
    if (still || !rt || !box) return;
    const { H, R, bites } = box;
    const rand = rng(seed + 99);
    const flakes = bites.flatMap((b) =>
      Array.from({ length: CRUMBS }, () => {
        const a = rand() * Math.PI * 2;
        return { x: b.x + Math.cos(a) * R * 0.9, y: b.y + Math.sin(a) * R * 0.9, vx: (rand() - 0.5) * 1.1, vy: -0.2 - rand() * 0.7, s: R * (0.025 + rand() * 0.055), spin: (rand() - 0.5) * 900 };
      }),
    );
    let raf = 0;
    const draw = () => {
      raf = 0;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const snap = 0.035; // how long one bite takes
      bites.forEach((b, i) => {
        const t = clamp((p - b.at) / snap);
        const e = 1 - (1 - t) ** 3;
        const show = t > 0;
        const x = b.x + b.dx * R * 0.7 * (1 - e);
        const y = b.y + b.dy * R * 0.7 * (1 - e);
        const k = R * (0.25 + 0.75 * e);
        for (const [el, drop] of [
          [front.current[i], 0],
          [back.current[i], depth],
        ] as const) {
          if (!el) continue;
          el.style.display = show ? "block" : "none";
          if (show) el.setAttribute("transform", `translate(${x.toFixed(1)} ${(y + drop * 0.35).toFixed(1)}) rotate(${b.turn.toFixed(1)}) scale(${Math.max(0, k - drop).toFixed(2)})`);
        }
        for (let j = 0; j < CRUMBS; j++) {
          const el = bits.current[i * CRUMBS + j];
          const c = flakes[i * CRUMBS + j]!;
          if (!el) continue;
          const f = (p - b.at - snap * 0.4) * length * 1.6; // time since the bite, in scroll
          const cy = c.y + (c.vy * f + 2.6 * f * f) * H;
          const on = f > 0 && cy < H + 40;
          el.style.display = on ? "block" : "none";
          if (on) el.setAttribute("transform", `translate(${(c.x + c.vx * f * H * 0.5).toFixed(1)} ${cy.toFixed(1)}) rotate(${(c.spin * f).toFixed(1)}) scale(${c.s.toFixed(2)})`);
        }
      });
      if (page.current) {
        page.current.style.visibility = p >= 0.96 ? "hidden" : "visible";
        (page.current as WithInert).inert = p > 0.4;
      }
      if (toEl.current) (toEl.current as WithInert).inert = p < 0.6;
      if (scroller.current) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", kick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
    };
  }, [still, box, seed, depth, length, toHeight]);

  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ height: "100vh" }}>{from}</div>
        <div>{to}</div>
      </div>
    );

  const mask = (name: string, list: typeof front) => (
    <mask id={`${name}-${uid}`} maskUnits="userSpaceOnUse" x={0} y={0} width={box?.W ?? 0} height={box?.H ?? 0} style={{ maskType: "luminance" }}>
      <rect width={box?.W ?? 0} height={box?.H ?? 0} fill="#fff" />
      {box?.bites.map((_, i) => (
        <path
          key={i}
          ref={(el) => {
            list.current[i] = el;
          }}
          d={MARK}
          fill="#000"
          style={{ display: "none" }}
        />
      ))}
    </mask>
  );
  const use = (name: string) => (box ? `url(#${name}-${uid})` : undefined);

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", transition: "none" }}>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div ref={scroller} style={{ transition: "none" }}>
            {to}
          </div>
        </div>
        <div ref={page} style={{ position: "absolute", inset: 0, transition: "none" }}>
          <div aria-hidden style={{ position: "absolute", inset: 0, background: crumb, mask: use("back"), WebkitMask: use("back") }} />
          <div style={{ position: "absolute", inset: 0, mask: use("front"), WebkitMask: use("front") }}>{from}</div>
        </div>
        <svg aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <defs>
            {mask("front", front)}
            {mask("back", back)}
          </defs>
          <g fill={crumb}>
            {box?.bites.flatMap((_, i) =>
              Array.from({ length: CRUMBS }, (_, j) => (
                <path
                  key={`${i}-${j}`}
                  ref={(el) => {
                    bits.current[i * CRUMBS + j] = el;
                  }}
                  d="M-1 -.1L-.1 -.8L1 -.5L.5 .7L-.5 .5Z"
                  style={{ display: "none" }}
                />
              )),
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}
