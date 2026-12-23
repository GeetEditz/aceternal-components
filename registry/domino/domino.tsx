"use client";

/*
  Domino: a word made of tall slabs standing on the floor of the screen. Scrolling tips the first one, each
  slab knocks over the next, and the last one hits the edge of the page, which is a domino too: the whole
  screen tips over and falls away, with the next section behind it. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type DominoProps = {
  /** The word on the slabs, one letter each. Four to seven letters work best. */
  word: string;
  /** The section behind the page. It can be taller than the screen. */
  to: ReactNode;
  /** Colour of the slabs. */
  ink?: string;
  /** Colour of the page and of the letters. */
  paper?: string;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

type WithInert = HTMLDivElement & { inert: boolean };
type Geo = { w: number; h: number; s: number; margin: number; H: number; xs: number[] };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const FALL = 2.2; // a fall starts slowly and speeds up
const QUARTER = Math.PI / 2;

/* Does a slab leaning by `a` cut into the slab to its right, which leans by `b`? Both turn on their bottom right corner. */
function cuts(a: number, b: number, w: number, h: number, step: number) {
  const sa = Math.sin(a);
  const ca = Math.cos(a);
  const sb = Math.sin(b);
  const cb = Math.cos(b);
  // The two left corners of the next slab, seen from this slab's right face.
  const corners = [
    [step - w * cb, w * sb],
    [step - w * cb + h * sb, w * sb + h * cb],
  ];
  for (const [x, y] of corners) {
    const out = x! * ca - y! * sa;
    const along = x! * sa + y! * ca;
    if (out < -0.01 && along > 0 && along < h) return true;
  }
  // This slab's top right corner, seen from the next slab.
  const tx = h * sa - step;
  const ty = h * ca;
  const u = tx * cb - ty * sb;
  const v = tx * sb + ty * cb;
  return u > -w + 0.01 && u < 0 && v > 0 && v < h;
}
/* The furthest a slab can lean before it meets the next one. */
function limit(b: number, w: number, h: number, step: number) {
  let lo = 0;
  let hi = 0;
  while (hi < QUARTER && !cuts(hi, b, w, h, step)) {
    lo = hi;
    hi += 0.02;
  }
  if (hi >= QUARTER) return QUARTER;
  for (let i = 0; i < 12; i++) {
    const m = (lo + hi) / 2;
    if (cuts(m, b, w, h, step)) hi = m;
    else lo = m;
  }
  return lo;
}

export function Domino({ word, to, ink = "#161411", paper = "#efe9dc", length = 2.2, fontFamily, className, style }: DominoProps) {
  const chars = Array.from(word);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const slabs = useRef<(SVGGElement | null)[]>([]);
  const rects = useRef<(SVGRectElement | null)[]>([]);
  const texts = useRef<(SVGTextElement | null)[]>([]);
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
    if (!st || !rt) return;
    const letters = Array.from(word);
    const count = letters.length;
    let raf = 0;
    let dead = false;
    let geo: Geo | null = null;

    const measure = () => {
      const W = st.clientWidth;
      const H = st.clientHeight;
      const ctx = document.createElement("canvas").getContext("2d");
      if (!W || !H || !ctx || !count) return;
      // Slabs, the spaces between them, a little room on the left and a wider space before the edge.
      const w = W / (count + (count - 1) * 0.5 + 0.45 + 0.95);
      const h = Math.min(H * 0.74, w * (W < H ? 6.5 : 4.4));
      const s = w * 0.5;
      const xs = letters.map((_, i) => w * 0.45 + i * (w + s));
      geo = { w, h, s, margin: W - (xs[count - 1]! + w), H, xs };
      ctx.font = `900 100px ${getComputedStyle(st).fontFamily}`;
      const usual = ctx.measureText("N").width;
      const pad = w * 0.15;
      const bw = w - pad * 2;
      const bh = h - pad * 2;
      letters.forEach((ch, i) => {
        const r = rects.current[i];
        const t = texts.current[i];
        if (!r || !t) return;
        r.setAttribute("x", String(xs[i]));
        r.setAttribute("y", String(H - h));
        r.setAttribute("width", String(w));
        r.setAttribute("height", String(h));
        // Each letter is stretched to fill its slab, like condensed poster type.
        const m = ctx.measureText(ch);
        const gw = Math.max(1, m.actualBoundingBoxRight + m.actualBoundingBoxLeft);
        const gh = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
        const sx = Math.min(bw / gw, (bw / usual) * 1.6);
        const sy = bh / gh;
        const left = xs[i]! + (w - gw * sx) / 2;
        t.setAttribute("transform", `translate(${left + m.actualBoundingBoxLeft * sx} ${H - h + pad + m.actualBoundingBoxAscent * sy}) scale(${sx} ${sy})`);
      });
      draw();
    };

    const draw = () => {
      raf = 0;
      if (!geo) return;
      const { w, h, s, margin, H, xs } = geo;
      const A = length * H;
      const y = -rt.getBoundingClientRect().top;
      const p = still ? 0 : clamp(y / A);
      // How long a slab takes to reach the next one, as part of a full fall, and the last one to reach the edge.
      const touch = Math.pow(Math.asin(Math.min(1, s / h)) / QUARTER, 1 / FALL);
      const wall = Math.asin(Math.min(1, margin / h));
      const touchWall = Math.pow(wall / QUARTER, 1 / FALL);
      const hit = 0.6; // the moment the page is hit
      const D = (hit - 0.03) / ((count - 1) * touch + touchWall);
      const lean = new Array<number>(count).fill(0);
      for (let i = count - 1; i >= 0; i--) {
        const free = QUARTER * Math.pow(clamp((p - 0.03 - i * touch * D) / D), FALL);
        const most = i === count - 1 ? wall : limit(lean[i + 1]!, w, h, w + s);
        lean[i] = Math.min(free, most);
      }
      lean.forEach((a, i) => slabs.current[i]?.setAttribute("transform", `rotate(${((a * 180) / Math.PI).toFixed(3)} ${xs[i]! + w} ${H})`));

      const tip = Math.pow(clamp((p - hit) / (1 - hit)), 2);
      if (page.current) {
        page.current.style.transform = `rotate(${(tip * 92).toFixed(3)}deg)`;
        page.current.style.visibility = p >= 1 ? "hidden" : "visible";
      }
      if (toEl.current && !still) (toEl.current as WithInert).inert = p < 0.8;
      if (scroller.current && !still) scroller.current.style.transform = `translate3d(0, ${-clamp(y - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    measure();
    void document.fonts?.ready.then(() => !dead && measure());
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    addEventListener("scroll", kick, { passive: true });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", kick);
    };
  }, [still, word, length, toHeight]);

  const sheet = (
    <div ref={page} style={{ position: "absolute", inset: 0, background: paper, transformOrigin: "100% 100%", boxShadow: "0 0 60px rgba(0,0,0,.35)", transition: "none" }}>
      <h2 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", margin: 0 }}>{word}</h2>
      <svg aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {chars.map((ch, i) => (
          <g
            key={i}
            ref={(el) => {
              slabs.current[i] = el;
            }}
          >
            <rect
              ref={(el) => {
                rects.current[i] = el;
              }}
              fill={ink}
            />
            <text
              ref={(el) => {
                texts.current[i] = el;
              }}
              fontSize={100}
              fontWeight={900}
              fill={paper}
            >
              {ch}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );

  if (still)
    return (
      <div ref={root} className={className} style={style}>
        <div ref={stage} style={{ position: "relative", height: "100vh", overflow: "hidden", fontFamily }}>
          {sheet}
        </div>
        <div>{to}</div>
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", fontFamily, transition: "none" }}>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div ref={scroller} style={{ transition: "none" }}>
            {to}
          </div>
        </div>
        {sheet}
      </div>
    </div>
  );
}
