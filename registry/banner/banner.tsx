"use client";

/*
  Banner: a page transition carried by a giant word. A tall band with one huge word, set up the side,
  sweeps across the screen as you scroll. The screen you are leaving is on one side of it and the next
  section on the other. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type BannerProps = {
  /** The screen you leave. It is pinned while the band sweeps across. */
  from: ReactNode;
  /** The section you arrive in. It can be taller than the screen. */
  to: ReactNode;
  /** The word on the band. Short, heavy words work best. */
  word: string;
  /** Colour of the band. */
  color?: string;
  /** Colour of the word. */
  ink?: string;
  /** Which way the band travels. */
  direction?: "left" | "right";
  /** How much scrolling the sweep takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function Banner({ from, to, word, color = "#ff5b37", ink = "#161411", direction = "left", length = 1.1, fontFamily, className, style }: BannerProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fromEl = useRef<HTMLDivElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const size = useRef({ bw: 0 });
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
    if (still || !st || !rt) return;
    let raf = 0;
    let dead = false;

    /* Set the word to run the full height of the screen; the band is as wide as the letters are tall. */
    const measure = () => {
      const W = st.clientWidth;
      const H = st.clientHeight;
      if (!W || !H) return;
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      const fam = getComputedStyle(st).fontFamily;
      ctx.font = `900 100px ${fam}`;
      const w100 = ctx.measureText(word).width || 1;
      const fs = Math.min((100 * H * 0.9) / w100, W * 0.36);
      const bw = fs * 1.08;
      size.current.bw = bw;
      if (label.current) label.current.style.fontSize = `${fs}px`;
      if (band.current) band.current.style.width = `${bw}px`;
      if (!dead) setReady(true);
      draw();
    };

    const draw = () => {
      raf = 0;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const bw = size.current.bw;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const e = ease(p);
      const left = direction === "left";
      // Centre of the band: from just off one side to just off the other.
      const cx = left ? W + bw / 2 - (W + bw) * e : -bw / 2 + (W + bw) * e;
      if (band.current) band.current.style.transform = `translate3d(${cx - bw / 2}px, 0, 0)`;
      if (fromEl.current) {
        // The old screen is on the side the band has not reached yet.
        fromEl.current.style.clipPath = left ? `inset(0 ${Math.max(0, W - cx)}px 0 0)` : `inset(0 0 0 ${Math.max(0, cx)}px)`;
        (fromEl.current as HTMLDivElement & { inert: boolean }).inert = p >= 0.5;
      }
      if (toEl.current) (toEl.current as HTMLDivElement & { inert: boolean }).inert = p < 0.5;
      if (scroller.current) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;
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
  }, [still, word, direction, length, toHeight]);

  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ minHeight: "100vh" }}>{from}</div>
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
        <div ref={fromEl} style={{ position: "absolute", inset: 0, transition: "none" }}>
          {from}
        </div>
        <div ref={band} aria-hidden style={{ position: "absolute", top: 0, bottom: 0, left: 0, background: color, color: ink, display: "grid", placeContent: "center", willChange: "transform", pointerEvents: "none", transition: "none" }}>
          <span ref={label} style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: 900, lineHeight: 1, letterSpacing: "-0.04em", textTransform: "uppercase", whiteSpace: "nowrap", transition: "none" }}>
            {word}
          </span>
        </div>
      </div>
    </div>
  );
}
