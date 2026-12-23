"use client";

/*
  Fuse: a spark runs along a fuse that weaves through the letters of a headline, reaches the bomb at the end,
  and the bang blows the screen open to the next section. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type FuseProps = {
  /** The word the fuse runs through. */
  word: string;
  /** The section behind the bang. It can be taller than the screen. */
  to: ReactNode;
  /** Colour of the letters, the bomb and the fuse. */
  ink?: string;
  /** Background behind the word. */
  paper?: string;
  /** Colour of the spark and the first flash. */
  spark?: string;
  /** Colour of the second flash. */
  flash?: string;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

type Geo = { W: number; H: number; mids: number[]; yc: number; cap: number; bx: number; by: number; R: number; total: number };
type WithInert = HTMLDivElement & { inert: boolean };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const POINTS = 15;
const BANG = 0.66; // when the bomb goes off

/* A jagged star, as points around 0,0. `n` picks one of a few fixed shapes. */
function star(r: number, n: number, turn = 0, deep = 0.62): [number, number][] {
  return Array.from({ length: POINTS * 2 }, (_, i) => {
    const wob = 0.5 + 0.5 * Math.sin(i * 12.9 + n * 7.7);
    const k = i % 2 ? deep * (0.94 + 0.12 * wob) : 0.84 + 0.32 * wob;
    const a = (i / (POINTS * 2)) * Math.PI * 2 + turn;
    return [Math.cos(a) * r * k, Math.sin(a) * r * k];
  });
}
const pts = (list: [number, number][]) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

export function Fuse({ word, to, ink = "#161411", paper = "#efe9dc", spark = "#ffc53d", flash = "#ff5b37", length = 2.6, fontFamily, className, style }: FuseProps) {
  const chars = Array.from(word);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const texts = useRef<(SVGTextElement | null)[]>([]);
  const fuse = useRef<SVGPathElement>(null);
  const bomb = useRef<SVGGElement>(null);
  const fire = useRef<SVGGElement>(null);
  const flame = useRef<SVGPolygonElement>(null);
  const core = useRef<SVGPolygonElement>(null);
  const bursts = useRef<(SVGPolygonElement | null)[]>([]);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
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
    const n = letters.length;
    let raf = 0;
    let dead = false;
    let geo: Geo | null = null;

    const build = () => {
      const W = st.clientWidth;
      const H = st.clientHeight;
      const ctx = document.createElement("canvas").getContext("2d");
      const path = fuse.current;
      if (!W || !H || !ctx || !path || !n) return;
      ctx.font = `900 100px ${getComputedStyle(st).fontFamily}`;
      const cap100 = ctx.measureText("H").actualBoundingBoxAscent || 72;
      const gap = 17;
      const ball = cap100 * 0.36;
      const boxes = letters.map((l) => {
        const m = ctx.measureText(l);
        return { l: m.actualBoundingBoxLeft, w: Math.max(10, m.actualBoundingBoxLeft + m.actualBoundingBoxRight) };
      });
      const wide = boxes.reduce((a, b) => a + b.w + gap, 0) + ball * 2;
      const kx = Math.min((W * 0.88) / wide, (H * 0.5) / cap100);
      const ky = Math.min(kx * (W < H ? 2.1 : 1.25), (H * 0.5) / cap100);
      const cap = cap100 * ky;
      const yc = H / 2;
      const base = yc + cap / 2;
      const R = ball * kx;
      let x = (W - wide * kx) / 2;
      const mids: number[] = [];
      const gaps: number[] = [];
      boxes.forEach((b, i) => {
        const t = texts.current[i];
        t?.setAttribute("font-size", "100");
        t?.setAttribute("x", String(b.l - b.w / 2));
        t?.setAttribute("y", String(cap100 / 2));
        t?.setAttribute("data-scale", `${kx} ${ky}`);
        mids.push(x + (b.w * kx) / 2);
        x += b.w * kx;
        gaps.push(x + (gap * kx) / 2);
        x += gap * kx;
      });
      const bx = x + R;
      const by = base - R;
      // The fuse goes over one letter and under the next, and always comes to the bomb from above.
      const out = cap / 2 + Math.max(18, cap * 0.13);
      const side = (i: number) => ((n - 1 - i) % 2 ? out : -out);
      let d = `M-20 ${yc + side(0)}L${mids[0]} ${yc + side(0)}`;
      for (let i = 0; i < n - 1; i++) {
        const a = yc + side(i);
        const b = yc + side(i + 1);
        const g = gaps[i]!;
        d += `C${g} ${a} ${g} ${a} ${g} ${(a + yc) / 2}L${g} ${(b + yc) / 2}C${g} ${b} ${g} ${b} ${mids[i + 1]} ${b}`;
      }
      d += `C${bx} ${yc - out} ${bx} ${yc - out} ${bx} ${by - R * 1.25}`;
      path.setAttribute("d", d);
      path.setAttribute("stroke-width", String(Math.max(4, Math.min(W, H) * 0.011)));
      const total = path.getTotalLength();
      path.setAttribute("stroke-dasharray", `${total} ${total}`);
      geo = { W, H, mids, yc, cap, bx, by, R, total };
      draw();
    };

    const draw = () => {
      raf = 0;
      const path = fuse.current;
      if (!geo || !path) return;
      const { W, H, mids, yc, cap, bx, by, R, total } = geo;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = still ? 0 : clamp(s / A);

      const burnt = clamp((p - 0.02) / 0.52);
      const tip = path.getPointAtLength(total * burnt);
      path.setAttribute("stroke-dashoffset", String(-total * burnt));
      path.style.visibility = burnt >= 1 ? "hidden" : "visible";

      const bang = clamp((p - BANG) / (1 - BANG));
      const size = Math.min(W, H);
      if (fire.current) {
        fire.current.style.display = burnt > 0 && burnt < 1 ? "block" : "none";
        fire.current.setAttribute("transform", `translate(${tip.x.toFixed(1)} ${tip.y.toFixed(1)})`);
        // The spark takes a new shape every few pixels, like a hand-drawn cartoon.
        const beat = Math.floor(burnt * 90);
        const r = size * (0.085 + 0.025 * Math.sin(beat * 2.4));
        flame.current?.setAttribute("points", pts(star(r, beat, beat * 0.7, 0.42)));
        core.current?.setAttribute("points", pts(star(r * 0.52, beat + 3, beat * 1.1, 0.5)));
      }

      letters.forEach((_, i) => {
        const t = texts.current[i];
        if (!t) return;
        const mx = mids[i]!;
        // A letter starts when the spark goes by, and is thrown when the bomb goes off.
        const close = burnt > 0 && burnt < 1 ? clamp(1 - Math.abs(tip.x - mx) / (cap * 0.45)) : 0;
        const from = tip.y < yc ? 1 : -1;
        const throwT = bang > 0 ? bang * (1 + 0.5 * Math.sin(i * 5.3)) : 0;
        const dx = mx - bx;
        const far = 1 + (W * 1.5 * throwT) / Math.max(1, Math.abs(dx));
        const x = bx + dx * far;
        const y = yc + close * from * cap * 0.07 + Math.sin(i * 2.7 + 0.6) * H * 1.5 * throwT;
        const turn = close * 5 * (i % 2 ? 1 : -1) + throwT * (i % 2 ? 420 : -360);
        t.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${t.getAttribute("data-scale")})`);
      });

      // The bomb swells in three heartbeats before it goes.
      const load = clamp((p - 0.54) / (BANG - 0.54));
      const swell = 1 + 0.1 * load + 0.2 * load * Math.abs(Math.sin(load * Math.PI * 3));
      if (bomb.current) {
        bomb.current.style.display = bang > 0.05 ? "none" : "block";
        bomb.current.setAttribute("transform", `translate(${bx} ${by + R}) scale(${(R * swell).toFixed(2)}) translate(0 -1)`);
      }

      const reach = Math.max(Math.hypot(bx, by), Math.hypot(bx, H - by), Math.hypot(W - bx, by), Math.hypot(W - bx, H - by)) / 0.55;
      const grow = (delay: number) => reach * clamp((bang - delay) / 0.62) ** 1.7;
      [0, 0.1, 0.19].forEach((delay, i) => {
        const b = bursts.current[i];
        if (!b) return;
        const r = bang > delay ? size * 0.12 * clamp((bang - delay) / 0.06) + grow(delay) : 0;
        b.setAttribute("points", r > 0 ? pts(star(r, i + 1, i * 0.4 + bang * 0.25)) : "");
      });
      const el = toEl.current;
      if (el && !still) {
        const r = bang > 0.28 ? grow(0.28) : 0;
        el.style.visibility = r > 0 ? "visible" : "hidden";
        el.style.clipPath = bang >= 0.92 ? "none" : `polygon(${star(r, 4, 1.2 + bang * 0.25).map(([x, y]) => `${(bx + x).toFixed(1)}px ${(by + y).toFixed(1)}px`).join(",")})`;
        (el as WithInert).inert = p < 0.9;
        if (art.current) art.current.style.visibility = bang >= 0.92 ? "hidden" : "visible";
        bursts.current.forEach((b) => b?.setAttribute("transform", `translate(${bx} ${by})`));
      }
      if (scroller.current && !still) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    build();
    void document.fonts?.ready.then(() => !dead && build());
    const ro = new ResizeObserver(build);
    ro.observe(st);
    addEventListener("scroll", kick, { passive: true });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", kick);
    };
  }, [still, word, length, toHeight]);

  const cover = (
    <>
      <h2 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", margin: 0 }}>{word}</h2>
      <svg ref={art} aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, transition: "none" }}>
        <g fill={ink} fontWeight={900}>
          {chars.map((ch, i) => (
            <text
              key={i}
              ref={(el) => {
                texts.current[i] = el;
              }}
            >
              {ch}
            </text>
          ))}
        </g>
        <path ref={fuse} fill="none" stroke={ink} strokeLinejoin="round" />
        <g ref={bomb}>
          <rect x={-0.3} y={-1.27} width={0.6} height={0.45} rx={0.06} fill={ink} />
          <circle r={1} fill={ink} />
          <path d="M-.66 -.1A.68 .68 0 0 1 -.22 -.64" fill="none" stroke={paper} strokeWidth={0.12} strokeLinecap="round" />
        </g>
        <g ref={fire} style={{ display: "none" }}>
          <polygon ref={flame} fill={flash} />
          <polygon ref={core} fill={spark} />
        </g>
        {[spark, flash, ink].map((c, i) => (
          <polygon
            key={i}
            ref={(el) => {
              bursts.current[i] = el;
            }}
            fill={c}
          />
        ))}
      </svg>
    </>
  );

  if (still)
    return (
      <div ref={root} className={className} style={style}>
        <div ref={stage} style={{ position: "relative", height: "100vh", overflow: "hidden", fontFamily, background: paper }}>
          {cover}
        </div>
        <div>{to}</div>
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", fontFamily, background: paper, transition: "none" }}>
        {cover}
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden", transition: "none" }}>
          <div ref={scroller} style={{ transition: "none" }}>
            {to}
          </div>
        </div>
      </div>
    </div>
  );
}
