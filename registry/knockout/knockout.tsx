"use client";

/*
  Knockout: a page transition where the screen is a giant word. The letters are windows onto the next
  section. As you scroll, the page zooms into the thickest part of the lettering until the window fills the
  screen, then the next section scrolls on as normal. Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type KnockoutProps = {
  /** The word on the first screen. Short, heavy words work best. */
  word: string;
  /** The section you arrive in. Seen through the letters from the start. Can be taller than the screen. */
  to: ReactNode;
  /** Colour of the first screen (everything that is not a letter). */
  color?: string;
  /** Colour of the small hint at the bottom. */
  ink?: string;
  /** Text of the hint. Use an empty string to hide it. */
  hint?: string;
  /** Index of the letter to zoom into. By default the letter with the most room is chosen. */
  dive?: number;
  /** How much scrolling the zoom takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

type Geo = { W: number; H: number; fx: number; fy: number; r: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function Knockout({ word, to, color = "#efe9dc", ink = "#161411", hint = "Scroll", dive, length = 1.3, fontFamily, className, style }: KnockoutProps) {
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const group = useRef<SVGGElement>(null);
  const text = useRef<SVGTextElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const hintEl = useRef<HTMLDivElement>(null);
  const geo = useRef<Geo | null>(null);
  const [toHeight, setToHeight] = useState(0);
  const [still, setStill] = useState(false);
  const [ready, setReady] = useState(false);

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
    const tx = text.current;
    if (still || !st || !rt || !tx) return;
    let raf = 0;
    let dead = false;

    /* Fit the word to the screen, then find the point inside the lettering that is furthest from any edge:
       that is where the zoom heads for, because a window there fills the screen soonest. */
    const measure = () => {
      const W = st.clientWidth;
      const H = st.clientHeight;
      if (!W || !H) return;
      const fam = getComputedStyle(st).fontFamily;
      const k = Math.min(1, 360 / W);
      const c = document.createElement("canvas");
      c.width = Math.ceil(W * k);
      c.height = Math.ceil(H * k);
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.scale(k, k);
      ctx.font = `900 100px ${fam}`;
      const w100 = ctx.measureText(word).width || 1;
      const fs = Math.min((100 * W * 0.92) / w100, H * 0.62);
      ctx.font = `900 ${fs}px ${fam}`;
      const baseline = H / 2 + ctx.measureText("H").actualBoundingBoxAscent / 2;
      const total = ctx.measureText(word).width;
      const left = W / 2 - total / 2;
      ctx.fillStyle = "#000";
      ctx.fillText(word, left, baseline);
      tx.setAttribute("x", String(left));
      tx.setAttribute("y", String(baseline));
      tx.setAttribute("font-size", String(fs));

      const cw = c.width;
      const ch = c.height;
      const px = ctx.getImageData(0, 0, cw, ch).data;
      const d = new Float32Array(cw * ch);
      for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3]! > 127 ? 1e6 : 0;
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
          const i = y * cw + x;
          let v = d[i]!;
          if (!v) continue;
          if (x > 0) v = Math.min(v, d[i - 1]! + 1);
          if (y > 0) {
            v = Math.min(v, d[i - cw]! + 1);
            if (x > 0) v = Math.min(v, d[i - cw - 1]! + 1.4142);
            if (x < cw - 1) v = Math.min(v, d[i - cw + 1]! + 1.4142);
          }
          d[i] = v;
        }
      for (let y = ch - 1; y >= 0; y--)
        for (let x = cw - 1; x >= 0; x--) {
          const i = y * cw + x;
          let v = d[i]!;
          if (!v) continue;
          if (x < cw - 1) v = Math.min(v, d[i + 1]! + 1);
          if (y < ch - 1) {
            v = Math.min(v, d[i + cw]! + 1);
            if (x < cw - 1) v = Math.min(v, d[i + cw + 1]! + 1.4142);
            if (x > 0) v = Math.min(v, d[i + cw - 1]! + 1.4142);
          }
          d[i] = v;
        }
      let x0 = left;
      let x1 = left + total;
      if (dive !== undefined && dive >= 0 && dive < word.length) {
        x0 = left + ctx.measureText(word.slice(0, dive)).width;
        x1 = left + ctx.measureText(word.slice(0, dive + 1)).width;
      }
      let best = 0;
      let bx = W / 2;
      let by = H / 2;
      for (let y = 0; y < ch; y++)
        for (let x = Math.floor(x0 * k); x <= Math.min(cw - 1, Math.ceil(x1 * k)); x++) {
          const v = d[y * cw + x]!;
          if (v > best && v < 1e5) {
            best = v;
            bx = x / k;
            by = y / k;
          }
        }
      geo.current = { W, H, fx: bx, fy: by, r: Math.max(2, (best - 0.5) / k) };
      if (!dead) setReady(true);
      draw();
    };

    const draw = () => {
      raf = 0;
      const g = geo.current;
      if (!g) return;
      const A = length * g.H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const e = ease(p);
      const end = (Math.hypot(g.W, g.H) / 2 / g.r) * 1.08;
      const sc = Math.exp(Math.log(end) * e);
      const cx = g.fx + (g.W / 2 - g.fx) * e;
      const cy = g.fy + (g.H / 2 - g.fy) * e;
      group.current?.setAttribute("transform", `translate(${cx} ${cy}) scale(${sc}) translate(${-g.fx} ${-g.fy})`);
      if (svg.current) svg.current.style.visibility = sc * g.r >= Math.hypot(g.W, g.H) / 2 ? "hidden" : "visible";
      if (hintEl.current) hintEl.current.style.opacity = String(clamp(1 - p * 12));
      if (toEl.current) (toEl.current as HTMLDivElement & { inert: boolean }).inert = p < 0.9;
      if (scroller.current) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - g.H))}px, 0)`;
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
  }, [still, word, dive, length, toHeight]);

  if (still)
    return (
      <div className={className} style={{ fontFamily, ...style }}>
        <div style={{ minHeight: "100vh", display: "grid", placeContent: "center", background: color, color: ink, textAlign: "center", padding: 24 }}>
          <h2 style={{ margin: 0, fontSize: "clamp(3rem, 16vw, 14rem)", lineHeight: 0.85, fontWeight: 900, letterSpacing: "-0.05em" }}>{word}</h2>
        </div>
        <div>{to}</div>
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", fontFamily, visibility: ready ? "visible" : "hidden", transition: "none" }}>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div ref={scroller} style={{ willChange: "transform", transition: "none" }}>
            {to}
          </div>
        </div>
        <h2 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", margin: 0 }}>{word}</h2>
        <svg ref={svg} aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <defs>
            <mask id={`kn-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
              <rect width="100%" height="100%" fill="#fff" />
              <g ref={group}>
                <text ref={text} fill="#000" fontWeight={900} style={{ transition: "none" }}>
                  {word}
                </text>
              </g>
            </mask>
          </defs>
          <rect width="100%" height="100%" fill={color} mask={`url(#kn-${uid})`} />
        </svg>
        {hint ? (
          <div ref={hintEl} aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 28, textAlign: "center", color: ink, fontSize: 12, letterSpacing: "0.22em", textTransform: "uppercase", pointerEvents: "none", transition: "none" }}>
            {hint} ↓
          </div>
        ) : null}
      </div>
    </div>
  );
}
