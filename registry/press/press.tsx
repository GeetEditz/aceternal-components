"use client";

/*
  Press: the next section comes down like the plate of a hydraulic press and crushes the headline under it.
  The letters hold for a moment, shake and buckle, then give way until they are flat.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type PressProps = {
  /** The word that is crushed. */
  word: string;
  /** The section that comes down. It can be taller than the screen. */
  to: ReactNode;
  /** Colour of the letters. */
  ink?: string;
  /** Background behind the word. */
  paper?: string;
  /** Colour of the plate under the section. */
  plate?: string;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

type WithInert = HTMLDivElement & { inert: boolean };
type Glyph = { art: HTMLCanvasElement; x: number; w: number };
const PLATE = 26; // thickness of the plate, in pixels
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const soft = (t: number) => t * t * (3 - 2 * t);

export function Press({ word, to, ink = "#161411", paper = "#efe9dc", plate = "#161411", length = 2, fontFamily, className, style }: PressProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const plateEl = useRef<HTMLDivElement>(null);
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
    const canvas = cv.current;
    const ctx = canvas?.getContext("2d");
    if (!st || !rt || !canvas || !ctx) return;
    let raf = 0;
    let dead = false;
    let glyphs: Glyph[] = [];
    let tall = 0;

    /* Each letter is drawn once, stretched tall, on a canvas of its own. */
    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = st.clientWidth;
      const H = st.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return;
      const font = `900 200px ${getComputedStyle(st).fontFamily}`;
      probe.font = font;
      const boxes = Array.from(word).map((ch) => {
        const m = probe.measureText(ch);
        return { ch, m, w: Math.max(12, m.actualBoundingBoxLeft + m.actualBoundingBoxRight) };
      });
      const space = 12;
      const total = boxes.reduce((n, b) => n + b.w, 0) + space * (boxes.length - 1);
      const kx = (canvas.width * 0.86) / total;
      tall = canvas.height * (W < H ? 0.46 : 0.66);
      let x = canvas.width * 0.07;
      glyphs = boxes.map(({ ch, m, w }) => {
        const art = document.createElement("canvas");
        art.width = Math.max(1, Math.round(w * kx));
        art.height = Math.max(1, Math.round(tall));
        const c = art.getContext("2d");
        const up = m.actualBoundingBoxAscent;
        const h = Math.max(1, up + m.actualBoundingBoxDescent);
        if (c) {
          c.scale(art.width / w, art.height / h);
          c.font = font;
          c.fillStyle = ink;
          c.fillText(ch, m.actualBoundingBoxLeft, up);
        }
        const g = { art, x: x + (w * kx) / 2, w: w * kx };
        x += (w + space) * kx;
        return g;
      });
      draw();
    };

    const draw = () => {
      raf = 0;
      if (!glyphs.length) return;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = still ? 0 : clamp(s / A);
      const free = 1 - tall / canvas.height; // the room above the letters
      // The plate drops, meets the letters, is held for a while, and then goes through.
      let down: number;
      if (p < 0.3) down = free * soft(p / 0.3) ** 1.2;
      else if (p < 0.62) down = free + (1 - free) * 0.24 * ((p - 0.3) / 0.32) ** 0.7;
      else down = free + (1 - free) * (0.24 + 0.76 * clamp((p - 0.62) / 0.33) ** 2.2);

      const w = canvas.width;
      const h = canvas.height;
      const k = clamp((1 - down) * (h / tall), 0, 1); // how much of their height the letters have left
      const load = 1 - k;
      ctx.clearRect(0, 0, w, h);
      if (k > 0.004) {
        const spread = 1 + 0.5 * load ** 1.4;
        const strain = clamp(load / 0.06) * clamp((k - 0.3) / 0.3);
        const top = h - tall * k;
        const bands = Math.max(6, Math.round(Math.min(160, (tall * k) / 2)));
        glyphs.forEach((g, i) => {
          const shake = Math.sin(p * 900 + i * 2.1) * w * 0.0016 * strain;
          const cx = w / 2 + (g.x - w / 2) * spread + shake;
          // They all bow the same way, so they never run into each other.
          const buckle = (w / glyphs.length) * 0.34 * Math.sin(Math.PI * clamp(load / 0.75)) * strain;
          for (let b = 0; b < bands; b++) {
            const v0 = b / bands;
            const v = (b + 0.5) / bands;
            const arch = Math.sin(Math.PI * v);
            const bow = Math.sin(Math.PI * 2 * v); // an S: out one way above, the other way below
            // Under load a letter is a little wider in the middle.
            const gw = g.w * spread * (1 + 0.05 * arch * clamp(load * 2.2) - 0.04 * clamp(load * 4));
            const y = Math.floor(top + v0 * tall * k);
            const y2 = Math.ceil(top + ((b + 1) / bands) * tall * k);
            ctx.drawImage(g.art, 0, v0 * g.art.height, g.art.width, g.art.height / bands, cx - gw / 2 + buckle * bow, y, gw, y2 - y);
          }
        });
      }
      if (still) return;
      const edge = down * H;
      if (toEl.current) {
        toEl.current.style.transform = `translate3d(0, ${(edge - H).toFixed(2)}px, 0)`;
        (toEl.current as WithInert).inert = p < 0.9;
      }
      if (plateEl.current) {
        plateEl.current.style.transform = `translate3d(0, ${(edge - PLATE * (1 - clamp((down - 0.97) / 0.03))).toFixed(2)}px, 0)`;
        plateEl.current.style.visibility = p >= 0.95 ? "hidden" : "visible";
      }
      canvas.style.visibility = p >= 0.95 ? "hidden" : "visible";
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
  }, [still, word, ink, length, toHeight]);

  const cover = (
    <>
      <h2 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", margin: 0 }}>{word}</h2>
      <canvas ref={cv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", transition: "none" }} />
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
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden", transform: "translateY(-100%)", transition: "none" }}>
          <div ref={scroller} style={{ transition: "none" }}>
            {to}
          </div>
        </div>
        <div ref={plateEl} aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: PLATE, background: plate, transform: `translateY(-${PLATE}px)`, transition: "none" }} />
      </div>
    </div>
  );
}
