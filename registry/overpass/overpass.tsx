"use client";

/**
 * Overpass: a band that swings across the page with words running along it. It draws itself in from the right when you get there.
 *
 * The idea comes from the orange band on two26.studio. This is an independent version of it.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from "react";

export type OverpassProps = {
  /** What runs along the band, one after another. */
  items: string[];
  /** Pixels a second. A minus sign turns it around. */
  speed?: number;
  /** How much scrolling pushes it. 0 leaves it alone. */
  push?: number;
  /** How strongly it bends. 0 is flat, 1 is as drawn. */
  bend?: number;
  /** What stands between the words. */
  dot?: string;
  /** Colour of the band. */
  band?: string;
  /** Colour of the words. */
  ink?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ovp{position:relative;width:100%;overflow:clip}.ovp svg{display:block;width:100%;height:auto;overflow:visible}
.ovp path[data-d]{stroke-dasharray:1.02 2;stroke-dashoffset:-1.02;transition:stroke-dashoffset 1.500s cubic-bezier(.55,.05,.15,1)}.ovp[data-in] path[data-d]{stroke-dashoffset:0}
.ovp text{font-weight:800;letter-spacing:-.03em;font-family:inherit}
@media (prefers-reduced-motion:reduce){.ovp path[data-d]{transition:none!important;stroke-dashoffset:0!important}}
`;

/** How large the thing is now, in pixels. */
function useSize(ref: RefObject<HTMLElement | null>, first: [number, number]) {
  const [s, set] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set([Math.round(e!.contentRect.width), Math.round(e!.contentRect.height)]));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return s;
}

export function Overpass({ items, speed = 75, push = 1, bend = 1, dot = "•", band = "#ff5a00", ink = "#ffffff", className, style }: OverpassProps) {
  const root = useRef<HTMLDivElement>(null), way = useRef<SVGPathElement>(null), one = useRef<SVGTextElement>(null), run = useRef<SVGTextPathElement>(null);
  const id = useId().replace(/[^\w-]/g, "");
  const [w] = useSize(root, [1440, 0]);
  const [many, setMany] = useState(4);
  // A narrow screen gets its own drawing, so that the words stay large.
  const small = w < 720, V = small ? 620 : 1440, thick = small ? 112 : 154, size = small ? 62 : 86, k = (small ? 0.62 : 1) * bend, x = (v: number) => +((v * V) / 1440).toFixed(1), base = thick / 2 + 8, y = (v: number) => +(base + v * k).toFixed(1);
  const curve = `M${x(-60)} ${y(232)}C${x(190)} ${y(104)} ${x(470)} ${y(34)} ${x(740)} ${y(11)}C${x(980)} ${y(-9)} ${x(1200)} ${y(0)} ${x(1500)} ${y(36)}`, high = Math.round(y(214) + thick / 2);
  const line = items.map((t) => `${t}\u00a0\u00a0${dot}\u00a0\u00a0`).join("");
  useEffect(() => {
    const el = root.current!, long = one.current!.getComputedTextLength(), all = way.current!.getTotalLength();
    const count = Math.min(40, Math.ceil(all / Math.max(60, long)) + 2);
    let raf = 0, last = 0, at = 0, extra = 0, top = scrollY, here = false, hold = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const first = requestAnimationFrame(() => setMany(count));
    const tick = (n: number) => {
      const dt = Math.min(0.05, last ? (n - last) / 1000 : 0);
      last = n;
      const moved = scrollY - top;
      top = scrollY;
      extra += (Math.abs(moved) * push * 9 - extra) * (1 - Math.exp(-dt * 6));
      if (!hold) at -= (speed + Math.sign(speed || 1) * extra) * dt;
      at = ((at % long) - long) % long;
      run.current?.setAttribute("startOffset", at.toFixed(2));
      raf = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => {
      if (e!.isIntersecting && !here) { here = true; el.setAttribute("data-in", ""); last = 0; top = scrollY; if (!calm) raf = requestAnimationFrame(tick); }
      else if (!e!.isIntersecting) { here = false; cancelAnimationFrame(raf); }
    }, { threshold: 0.15 });
    seen.observe(el);
    const over = (e: globalThis.PointerEvent) => { hold = e.type === "pointerenter" && e.pointerType === "mouse"; };
    const g = el.querySelector("g")!;
    g.addEventListener("pointerenter", over);
    g.addEventListener("pointerleave", over);
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(first); seen.disconnect(); g.removeEventListener("pointerenter", over); g.removeEventListener("pointerleave", over); };
  }, [line, speed, push, curve, size]);
  return (
    <div ref={root} className={`ovp${className ? ` ${className}` : ""}`} style={style}>
      <style href="aceternal-overpass" precedence="default">{CSS}</style>
      <svg viewBox={`0 0 ${V} ${high}`} role="img" aria-label={items.join(", ")}>
        <defs>
          <path ref={way} id={`${id}w`} d={`${curve}l3000 360`} />
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={V + 400} height={high + 400}><path data-d="" d={curve} pathLength={1} fill="none" stroke="#fff" strokeWidth={thick} strokeLinecap="round" /></mask>
        </defs>
        <text ref={one} fontSize={size} visibility="hidden" aria-hidden style={{ whiteSpace: "pre" }}>{line}</text>
        <g>
          <path data-d="" d={curve} pathLength={1} fill="none" stroke={band} strokeWidth={thick} strokeLinecap="round" />
          <g mask={`url(#${id}m)`}><text fontSize={size} fill={ink} dominantBaseline="central" style={{ whiteSpace: "pre" }}><textPath ref={run} href={`#${id}w`} startOffset="0">{line.repeat(many)}</textPath></text></g>
        </g>
      </svg>
    </div>
  );
}
