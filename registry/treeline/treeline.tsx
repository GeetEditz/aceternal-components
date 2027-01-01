"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

/*
  Treeline: the first screen of a page as a landscape in layers. A word as wide as the sky stands behind the trees, and
  a piece of your product under it. Scroll, and both go down behind the treeline while the hills and the trees come up,
  until only the view is left. Or the other way round for the end of a page, where the word comes up. React only.
*/

export type TreelineLayers = {
  /** The farthest. It stays where it is. */
  sky: string;
  /** Comes up a little. Clear above its edge. */
  hills?: string;
  /** What the word goes down behind. Clear above the trees. */
  trees: string;
  /** Comes in last, right in front. */
  front?: string;
};

export type TreelineProps = {
  /** The word. Short ones work best. */
  title: string;
  /** Pictures of the same shape, 16 by 9, which fit exactly over each other. */
  layers: TreelineLayers;
  /** Stands under the word: a part of your product. */
  children?: ReactNode;
  /** Lies over everything at the top, such as your menu. */
  bar?: ReactNode;
  /** Down for the start of a page, up for the end of it. */
  way?: "down" | "up";
  /** How far to scroll until it is over, in screens. */
  length?: number;
  /** Colours of the word, from top to bottom. */
  from?: string;
  to?: string;
  /** Width of the word, as a share of the screen. 0.7, or 0.54 on its way up, where it stands to the right. */
  wide?: number;
  /** How high the trees reach in their picture, from 0 to 1. On its way up the word stops above them. */
  treetops?: number;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.trl{position:relative;height:calc((1 + var(--length))*100svh)}
.trl-s{position:sticky;top:0;height:100svh;overflow:hidden;overflow:clip;isolation:isolate;background:#9cc0e6}
.trl-l{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%;pointer-events:none;-webkit-user-select:none;user-select:none;will-change:transform}
.trl-m{position:absolute;left:0;right:0;top:0;display:grid;justify-items:center;will-change:transform}
.trl-t{margin:0;width:max-content;font-weight:850;line-height:.76;letter-spacing:-.072em;white-space:nowrap;color:var(--from);filter:drop-shadow(0 .05em .09em #1d3f7a38)}
.trl-t span{display:block;padding:.06em .072em .2em 0;margin-bottom:-.2em;background:linear-gradient(var(--from) 42%,var(--to) 84%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.trl-c{width:min(66%,1180px);margin-top:1.800svh;text-align:start}
.trl-b{position:absolute;left:0;right:0;top:0;z-index:2}
@media (min-width:701px){.trl-s[data-up] .trl-m{justify-items:end;padding-right:3.300%}}
@media (max-width:700px){.trl-c{width:calc(100% - 32px)}}
@media (prefers-reduced-motion:reduce){.trl{height:100svh}.trl-s{position:relative}}
`;
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Treeline({ title, layers, children, bar, way = "down", length = 1.25, from = "#ffffff", to = "#fbe7ca", wide = way === "up" ? 0.54 : 0.7, treetops = 0.62, className, style }: TreelineProps) {
  const box = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), middle = useRef<HTMLDivElement>(null), word = useRef<HTMLHeadingElement>(null), card = useRef<HTMLDivElement>(null);
  const hills = useRef<HTMLImageElement>(null), trees = useRef<HTMLImageElement>(null), front = useRef<HTMLImageElement>(null), lid = useRef<HTMLDivElement>(null);
  const up = way === "up";

  useBefore(() => {
    const el = box.current!, st = stage.current!, still = matchMedia("(prefers-reduced-motion: reduce)");
    let H = 1, raf = 0, last = 0, p = -1, high = 0.105, low = 0.088, deep = 0.22;
    const want = () => {
      if (still.matches) return up ? 1 : 0;
      return Math.max(0, Math.min(1, -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - st.offsetHeight)));
    };
    const put = (e: HTMLElement | null, y: number) => { if (e) e.style.transform = `translate3d(0,${(y * H).toFixed(2)}px,0)`; };
    const ease = (a: number, b: number) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
    const draw = () => {
      // Near things travel far and far things hardly at all, which is what makes it deep.
      const k = up ? 1 : p;
      put(hills.current, 0.11 * (1 - k));
      put(trees.current, deep * (1 - k));
      put(front.current, up ? 0.12 * (1 - p) : 0.5 * (1 - ease(0.45, 1)));
      put(middle.current, up ? high + 0.7 * (1 - Math.min(1, p / 0.86)) ** 1.5 : low + p * (0.928 - low));
      if (card.current) card.current.inert = p > 0.55;
    };
    const step = (t: number) => {
      const to = want(), dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      p += (to - p) * (1 - Math.exp(-dt * 16));
      if (Math.abs(to - p) < 0.0004) p = to;
      draw();
      raf = p === to ? 0 : requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const fit = () => {
      const W = st.clientWidth, w = word.current!;
      H = st.clientHeight;
      // Under what lies at the top, however low the screen is.
      low = Math.max(0.088, ((lid.current?.offsetHeight ?? 0) - 8) / H);
      // A flat screen cuts off the top of the pictures, so there the trees start lower.
      deep = 0.22 + Math.min(0.25, Math.max(0, (W * 9) / 16 / H - 1) * 0.8);
      // As wide as asked for, but never so high that nothing is left of the sky.
      w.style.fontSize = "100px";
      // The pictures cover the screen from the bottom up, so this is what stays free above the trees.
      const free = H - Math.max(H, (W * 9) / 16) * treetops;
      const size = Math.min((100 * W * (W < 700 ? 0.9 : wide)) / w.offsetWidth, up ? Math.max(H * 0.14, (free - H * 0.045) / 0.82) : H * 0.42);
      w.style.fontSize = `${size.toFixed(1)}px`;
      high = Math.max(0.03, Math.min(0.105, (free - size * 0.82) / H));
      p = want();
      draw();
    };
    fit();
    void document.fonts?.ready.then(fit);
    const o = new ResizeObserver(fit);
    o.observe(st);
    // Caught on its way down, so that it also works inside something that scrolls by itself.
    addEventListener("scroll", wake, { passive: true, capture: true });
    return () => { o.disconnect(); cancelAnimationFrame(raf); raf = 0; removeEventListener("scroll", wake, { capture: true }); };
  }, [title, up, wide, treetops]);

  const Title = up ? "p" : "h1";
  return (
    <section ref={box} className={className ? `trl ${className}` : "trl"} style={{ "--length": length, "--from": from, "--to": to, ...style } as CSSProperties}>
      <style href="treeline" precedence="default">{CSS}</style>
      <div ref={stage} className="trl-s" data-up={up ? "" : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="trl-l" src={layers.sky} alt="" draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {layers.hills ? <img ref={hills} className="trl-l" src={layers.hills} alt="" draggable={false} /> : null}
        <div ref={middle} className="trl-m">
          <Title ref={word} className="trl-t"><span>{title}</span></Title>
          {children ? <div ref={card} className="trl-c">{children}</div> : null}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={trees} className="trl-l" src={layers.trees} alt="" draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {layers.front ? <img ref={front} className="trl-l" src={layers.front} alt="" draggable={false} /> : null}
        {bar ? <div ref={lid} className="trl-b">{bar}</div> : null}
      </div>
    </section>
  );
}
