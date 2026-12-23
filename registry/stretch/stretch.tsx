"use client";

/*
  Stretch: a page transition made from a word. Two cuts close in on the letters from above and below, and
  whatever they pass is pulled out to the edges of the screen, until the word is a row of full-height bars.
  The bars widen until they meet, and that colour is the next section. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type StretchProps = {
  /** The word that is pulled apart. */
  word: string;
  /** The section you arrive in. Give it the same background as `ink`. It can be taller than the screen. */
  to: ReactNode;
  /** Colour of the letters and bars. */
  ink?: string;
  /** Background behind the word. */
  paper?: string;
  /** Where the two cuts meet, from 0 (top of the letters) to 1 (bottom). */
  meet?: number;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

type WithInert = HTMLDivElement & { inert: boolean };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const soft = (t: number) => t * t * (3 - 2 * t);

export function Stretch({ word, to, ink = "#ff5b37", paper = "#efe9dc", meet = 0.34, length = 2, fontFamily, className, style }: StretchProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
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
    const canvas = cv.current;
    const ctx = canvas?.getContext("2d");
    if (!st || !rt || !canvas || !ctx) return;
    let raf = 0;
    let dead = false;
    let art: HTMLCanvasElement | null = null;
    let top = 0;
    let bottom = 0;
    let gaps: [number, number][] = []; // the empty spaces between the bars, where the two cuts meet

    let data = new Uint8ClampedArray(0);

    /* The solid stretches (or the empty ones) along one row of the word, with hard edges. */
    const runs = (y: number, solid: boolean) => {
      const w = canvas.width;
      const out: [number, number][] = [];
      let from = -1;
      for (let x = 0; x <= w; x++) {
        const on = x < w && data[(y * w + x) * 4 + 3]! >= 128 === solid;
        if (on && from < 0) from = x;
        if (!on && from >= 0) {
          out.push([from, x]);
          from = -1;
        }
      }
      return out;
    };

    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const w = Math.round(st.clientWidth * dpr);
      const h = Math.round(st.clientHeight * dpr);
      if (!w || !h) return;
      canvas.width = w;
      canvas.height = h;
      const a = document.createElement("canvas");
      a.width = w;
      a.height = h;
      const c = a.getContext("2d", { willReadFrequently: true });
      if (!c) return;
      const fam = getComputedStyle(st).fontFamily;
      c.font = `900 100px ${fam}`;
      const m = c.measureText(word);
      const wide = Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
      const tall = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
      const k = Math.min((w * 0.92) / wide, (h * 0.6) / tall);
      c.font = `900 ${100 * k}px ${fam}`;
      c.fillStyle = ink;
      top = Math.round((h - tall * k) / 2);
      bottom = Math.round(top + tall * k);
      c.fillText(word, (w - wide * k) / 2 + m.actualBoundingBoxLeft * k, top + m.actualBoundingBoxAscent * k);
      art = a;

      data = c.getImageData(0, 0, w, h).data;
      gaps = runs(Math.round(top + (bottom - top) * clamp(meet, 0.05, 0.95)), false);
      draw();
    };

    const draw = () => {
      raf = 0;
      if (!art) return;
      const w = canvas.width;
      const h = canvas.height;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = still ? 0 : clamp(s / A);

      const pull = ease(clamp((p - 0.04) / 0.52));
      const close = clamp((p - 0.56) / 0.3);
      const fade = soft(clamp((p - 0.88) / 0.12));
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);
      if (close <= 0) {
        const line = top + (bottom - top) * clamp(meet, 0.05, 0.95);
        // The cuts start just inside the letters, past the rounded tops that stand a little taller than the rest.
        const lip = (bottom - top) * 0.04;
        const a = Math.round(top + lip + (line - top - lip) * pull); // the upper cut
        const b = Math.max(a + 1, Math.round(bottom - lip + (line - bottom + lip) * pull)); // the lower cut
        ctx.drawImage(art, 0, 0);
        if (pull > 0) {
          // The row at each cut is pulled out to the edge. The stretch grows in, so the first moment is not a jump.
          const grow = ease(clamp((p - 0.04) / 0.26));
          const up = Math.round(a * grow);
          const down = Math.round((h - b) * grow);
          ctx.fillRect(0, a - up, w, up);
          ctx.fillRect(0, b, w, down);
          ctx.fillStyle = ink;
          for (const [l, r] of runs(a, true)) ctx.fillRect(l, a - up, r - l, up);
          for (const [l, r] of runs(b - 1, true)) ctx.fillRect(l, b, r - l, down);
        }
      } else {
        // Each gap closes on its own centre, the middle of the screen first. The outer two close to the edges.
        ctx.fillStyle = ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = paper;
        for (const [x0, x1] of gaps) {
          const mid = x0 <= 0 ? 0 : x1 >= w ? w : (x0 + x1) / 2;
          const late = Math.abs(mid - w / 2) / (w / 2);
          const k = 1 - Math.pow(clamp((close - late * 0.4) / 0.6), 1.7);
          const l = mid + (x0 - mid) * k;
          const r = mid + (x1 - mid) * k;
          if (r - l > 0.3) ctx.fillRect(l, 0, r - l, h);
        }
      }
      canvas.style.opacity = String(1 - fade);
      canvas.style.visibility = p >= 1 ? "hidden" : "visible";
      if (toEl.current && !still) (toEl.current as WithInert).inert = p < 0.9;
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
  }, [still, word, ink, paper, meet, length, toHeight]);

  const cover = (
    <>
      <h2 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", margin: 0 }}>{word}</h2>
      <canvas ref={cv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none", transition: "none" }} />
    </>
  );

  if (still)
    return (
      <div ref={root} className={className} style={style}>
        <div ref={stage} style={{ position: "relative", height: "100vh", overflow: "hidden", fontFamily }}>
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
