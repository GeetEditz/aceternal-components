"use client";

/*
  Concertina: content folded like a leaflet, in upright panels, that opens flat as it scrolls into view.
  The content can be an image or any React. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type ConcertinaProps = {
  /** What is printed on the sheet. It is laid out at the sheet's full size. */
  children: ReactNode;
  /** How many panels. */
  panels?: number;
  /** width / height of the open sheet. */
  ratio?: number;
  /** Degrees each panel is turned when fully folded. */
  fold?: number;
  /** Set 0 to 1 to drive it yourself; leave out to follow the scroll. */
  open?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function Concertina({ children, panels = 6, ratio = 16 / 9, fold = 82, open, className, style }: ConcertinaProps) {
  const box = useRef<HTMLDivElement>(null);
  const leaves = useRef<(HTMLDivElement | null)[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const n = Math.max(2, Math.round(panels));

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || !size.w) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = size.w / n;
    let raf = 0;
    const draw = () => {
      raf = 0;
      let p = open ?? 0;
      if (open === undefined) {
        // Starts as the sheet comes in from below, flat by the time it is centred.
        const r = el.getBoundingClientRect();
        p = clamp((innerHeight * 0.92 - r.top) / Math.max(1, innerHeight * 0.92 - (innerHeight - r.height) / 2));
      }
      if (reduced) p = 1;
      p = clamp(p);
      const a = (fold * (1 - p * p * (3 - 2 * p)) * Math.PI) / 180;
      const span = w * Math.cos(a);
      const left = (size.w - span * n) / 2;
      leaves.current.slice(0, n).forEach((leaf, i) => {
        if (!leaf) return;
        const sign = i % 2 ? -1 : 1;
        const x = left + (i + 0.5) * span - w / 2;
        leaf.style.transform = `translate3d(${x}px, 0, ${(-w / 2) * Math.sin(a)}px) rotateY(${(sign * a * 180) / Math.PI}deg)`;
        // Once flat, the first panel becomes the whole sheet: no hairline seams, and links anywhere work.
        const flat = a < 0.001;
        leaf.style.width = `${flat && i === 0 ? size.w : w + 0.6}px`;
        leaf.style.visibility = flat && i > 0 ? "hidden" : "visible";
        if (flat && i === 0) leaf.style.transform = "none";
        const shade = leaf.lastElementChild as HTMLElement;
        shade.style.opacity = String(flat ? 0 : Math.sin(a) * (i % 2 ? 0.25 : 0.7));
      });
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
    };
  }, [size, n, fold, open]);

  const w = size.w / n;

  return (
    <div ref={box} className={className} style={{ position: "relative", width: "100%", aspectRatio: String(ratio), perspective: 1600, ...style }}>
      {size.w === 0 ? <div style={{ position: "absolute", inset: 0 }}>{children}</div> : null}
      {size.w > 0 &&
        Array.from({ length: n }, (_, i) => (
          <div
            key={i}
            ref={(el) => void (leaves.current[i] = el)}
            // The first panel carries the content for screen readers; the rest are copies of it.
            aria-hidden={i > 0}
            inert={i > 0}
            style={{ position: "absolute", top: 0, bottom: 0, left: 0, overflow: "hidden", transition: "none" }}
          >
            <div style={{ position: "absolute", top: 0, left: -i * w, width: size.w, height: size.h }}>{children}</div>
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: i % 2 ? "linear-gradient(90deg, #fff, transparent)" : "linear-gradient(90deg, transparent, #000)", transition: "none" }} />
          </div>
        ))}
    </div>
  );
}
