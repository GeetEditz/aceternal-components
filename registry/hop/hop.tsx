"use client";

/*
  Hop: the full stop at the end of a headline comes to life. It bounces back along the tops of the letters,
  squashing each one as it lands, then jumps at the screen and becomes the next section.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type HopProps = {
  /** The headline, without its full stop. One short word works best. */
  word: string;
  /** The section the full stop becomes. Give it the same background as `dot`. */
  to: ReactNode;
  /** Colour of the letters. */
  ink?: string;
  /** Colour of the full stop. */
  dot?: string;
  /** Background behind the word. */
  paper?: string;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

type WithInert = HTMLDivElement & { inert: boolean };
type Point = { x: number; y: number };
type Geo = { base: number; cap: number; r: number; spots: Point[]; mids: number[] };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const REST = 0.36; // the part of each hop spent on a letter
const LEAP = 0.74; // when the last jump starts

export function Hop({ word, to, ink = "#161411", dot = "#ff5b37", paper = "#efe9dc", length = 2.8, fontFamily, className, style }: HopProps) {
  const chars = Array.from(word);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const ball = useRef<SVGCircleElement>(null);
  const texts = useRef<(SVGTextElement | null)[]>([]);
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
      const c = document.createElement("canvas");
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!W || !H || !ctx || !n) return;
      c.width = W;
      c.height = H;
      const fam = getComputedStyle(st).fontFamily;
      ctx.font = `900 100px ${fam}`;
      const cap100 = ctx.measureText("H").actualBoundingBoxAscent || 72;
      const wide = ctx.measureText(word).width + cap100 * 0.42;
      const size = Math.min((100 * W * 0.9) / wide, (100 * H * 0.42) / cap100);
      const cap = (cap100 * size) / 100;
      const r = cap * 0.17;
      const base = H * 0.5 + cap * 0.62;
      ctx.font = `900 ${size}px ${fam}`;
      ctx.fillStyle = "#000";
      let x = (W - (wide * size) / 100) / 2;
      const mids: number[] = [];
      letters.forEach((ch, i) => {
        const m = ctx.measureText(ch);
        const t = texts.current[i];
        t?.setAttribute("x", String(x));
        t?.setAttribute("y", String(base));
        t?.setAttribute("font-size", String(size));
        ctx.fillText(ch, x, base);
        mids.push(x + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2);
        x += m.width;
      });
      // Where the ball really touches each letter: roll it down onto the ink until its edge meets a pixel.
      const px = ctx.getImageData(0, 0, W, H).data;
      const land = (mx: number) => {
        let y = base - r;
        for (let dx = -Math.floor(r); dx <= r; dx++) {
          const cx = Math.round(mx + dx);
          if (cx < 0 || cx >= W) continue;
          let top = 0;
          while (top < H && px[(top * W + cx) * 4 + 3]! < 128) top++;
          if (top < H) y = Math.min(y, top - Math.sqrt(Math.max(0, r * r - dx * dx)));
        }
        return y;
      };
      const spots: Point[] = [{ x: x + cap * 0.06 + r, y: base - r }];
      for (let i = n - 1; i >= 0; i--) spots.push({ x: mids[i]!, y: land(mids[i]!) });
      geo = { base, cap, r, spots, mids };
      draw();
    };

    const draw = () => {
      raf = 0;
      if (!geo) return;
      const { base, cap, r, spots, mids } = geo;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = still ? 0 : clamp(s / A);

      const legs = spots.length - 1;
      const run = clamp((p - 0.03) / (LEAP - 0.03)) * legs;
      const leg = p >= LEAP ? legs : Math.min(legs - 1, Math.floor(run));
      const u = p >= LEAP ? clamp((p - LEAP) / (0.93 - LEAP)) : run - leg;
      const rest = p >= LEAP ? 0.2 : REST;
      const from = spots[leg]!;
      const dip = u < rest ? Math.sin((Math.PI * u) / rest) : 0; // pressing down before the jump
      const fly = clamp((u - rest) / (1 - rest));

      // Letters: the one under the ball is squashed, the ones it has left ring a little and settle.
      let sink = 0;
      for (let i = 0; i < n; i++) {
        const j = n - i; // this letter's place in the row of landings
        let k = 1;
        if (leg === j && u < rest) k = 1 - 0.46 * dip;
        else if ((leg === j && u >= rest) || (leg === j + 1 && p < LEAP)) {
          const t = leg === j ? u - rest : u + 1 - rest;
          k = 1 + 0.16 * Math.sin(t * 13) * Math.exp(-t * 3.4);
        }
        if (leg === j && u < rest) sink = (base - (from.y + r)) * (1 - k);
        const wide = 1 + (1 - k) * 0.35;
        texts.current[i]?.setAttribute("transform", `translate(${mids[i]!} ${base}) scale(${wide.toFixed(4)} ${k.toFixed(4)}) translate(${-mids[i]!} ${-base})`);
      }

      let x = from.x;
      let y = from.y + sink;
      let size = r;
      let sx = 1 + 0.28 * dip;
      let sy = 1 - 0.28 * dip;
      let turn = 0;
      if (fly > 0 && leg < legs) {
        const next = spots[leg + 1]!;
        const peak = Math.min(from.y, next.y) - cap * 0.42;
        const a = from.y - peak;
        const b = next.y - peak;
        // A true thrown arc: time up and time down follow from the two heights.
        const up = Math.sqrt(a) / (Math.sqrt(a) + Math.sqrt(b));
        x = from.x + (next.x - from.x) * fly;
        y = fly < up ? peak + a * (1 - fly / up) ** 2 : peak + b * ((fly - up) / (1 - up)) ** 2;
        const vy = fly < up ? -2 * (a / up) * (1 - fly / up) : 2 * (b / (1 - up)) * ((fly - up) / (1 - up));
        const pull = clamp(Math.abs(vy) / (cap * 14), 0, 0.09);
        turn = (Math.atan2(vy, next.x - from.x) * 180) / Math.PI;
        sx = 1 + pull;
        sy = 1 - pull;
      } else if (fly > 0) {
        const cover = Math.hypot(W, H) / 2 + 4;
        x = from.x + (W / 2 - from.x) * fly;
        y = from.y + (H / 2 - from.y) * fly - Math.sin(Math.PI * fly) * H * 0.2;
        size = r * Math.pow(cover / r, fly ** 1.5);
      }
      const b = ball.current;
      if (b) {
        b.setAttribute("r", size.toFixed(2));
        // While it is pressed down, the ball stays in touch with what is under it.
        const low = dip > 0 ? r * (1 - sy) : 0;
        b.setAttribute("transform", `translate(${x.toFixed(2)} ${(y + low).toFixed(2)}) rotate(${turn.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
      }
      if (art.current && !still) {
        art.current.style.opacity = String(1 - clamp((p - 0.93) / 0.07));
        art.current.style.visibility = p >= 1 ? "hidden" : "visible";
        // Once the ball covers the screen, only its colour is left to fade.
        art.current.style.background = p >= 0.93 ? "transparent" : paper;
      }
      if (toEl.current && !still) (toEl.current as WithInert).inert = p < 0.95;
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
  }, [still, word, paper, length, toHeight]);

  const cover = (
    <>
      <h2 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", margin: 0 }}>{word}</h2>
      <svg ref={art} aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, background: paper, pointerEvents: "none", transition: "none" }}>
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
        <circle ref={ball} fill={dot} />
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
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", fontFamily, transition: "none" }}>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div ref={scroller} style={{ transition: "none" }}>
            {to}
          </div>
        </div>
        {cover}
      </div>
    </div>
  );
}
