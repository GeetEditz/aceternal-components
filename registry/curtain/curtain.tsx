"use client";

/*
  Curtain: a page transition for moving between pages. Bars sweep across the whole screen to cover it, your
  navigation happens underneath, then the bars sweep away. Mount it once, call play() when a link is
  clicked. Self-contained: React only.
*/

import { forwardRef, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type CurtainHandle = {
  /**
   * Cover the screen, run midpoint while it is covered, then uncover. Resolves when the screen is clear again.
   * midpoint can be async (for example a router push followed by a wait for the new page).
   */
  play: (midpoint?: () => void | Promise<void>) => Promise<void>;
};

export type CurtainProps = {
  /** How many bars. */
  bars?: number;
  /** Which way the bars travel as they cover the screen. */
  direction?: "up" | "down" | "left" | "right";
  /** Two bar colours, used in turn. */
  colors?: [string, string];
  /** Large text shown in the middle while the screen is covered. */
  label?: ReactNode;
  /** Colour of the label. */
  labelColor?: string;
  /** How long each bar takes to cross, in ms. */
  duration?: number;
  /** Delay between one bar and the next, in ms. */
  stagger?: number;
  /** Where the delay starts: from the first bar, the last, or the middle. */
  from?: "start" | "end" | "center";
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.76,0,.24,1)";

export const Curtain = forwardRef<CurtainHandle, CurtainProps>(function Curtain(
  { bars = 6, direction = "up", colors = ["#161616", "#202020"], label, labelColor = "#f4f1ea", duration = 650, stagger = 70, from = "start", fontFamily, className, style },
  ref,
) {
  const bar = useRef<(HTMLDivElement | null)[]>([]);
  const text = useRef<HTMLDivElement>(null);
  const live = useRef<Promise<void> | null>(null);
  const [on, setOn] = useState(false);
  const n = Math.max(2, Math.round(bars));
  const vertical = direction === "up" || direction === "down";
  const forward = direction === "up" || direction === "left";

  const delay = (i: number) => {
    const k = from === "end" ? n - 1 - i : from === "center" ? Math.abs(i - (n - 1) / 2) * 2 : i;
    return k * stagger;
  };

  const run = async (midpoint?: () => void | Promise<void>) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      await midpoint?.();
      return;
    }
    setOn(true);
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const els = bar.current.filter((el): el is HTMLDivElement => !!el);
    const axis = vertical ? "scaleY" : "scaleX";
    const originIn = vertical ? (forward ? "50% 100%" : "50% 0%") : forward ? "100% 50%" : "0% 50%";
    const originOut = vertical ? (forward ? "50% 0%" : "50% 100%") : forward ? "0% 50%" : "100% 50%";
    const go = (to: "in" | "out") =>
      Promise.all(
        els.map((el, i) => {
          el.style.transformOrigin = to === "in" ? originIn : originOut;
          return el.animate([{ transform: `${axis}(${to === "in" ? 0 : 1})` }, { transform: `${axis}(${to === "in" ? 1 : 0})` }], { duration, delay: delay(i), easing: EASE, fill: "forwards" }).finished;
        }),
      );
    els.forEach((el) => (el.style.transform = `${axis}(0)`));
    await go("in");
    const t = text.current;
    if (t) await t.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 320, easing: "ease-out", fill: "forwards" }).finished;
    await midpoint?.();
    await new Promise((r) => setTimeout(r, label ? 260 : 80));
    if (t) await t.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-24px)" }], { duration: 240, easing: "ease-in", fill: "forwards" }).finished;
    await go("out");
    setOn(false);
  };

  useImperativeHandle(ref, () => ({
    play: (midpoint) => {
      if (live.current) return live.current;
      const p = run(midpoint).finally(() => {
        live.current = null;
      });
      live.current = p;
      return p;
    },
  }));

  return (
    <div
      aria-hidden
      className={className}
      style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: on ? "auto" : "none", visibility: on ? "visible" : "hidden", display: "flex", flexDirection: vertical ? "row" : "column", fontFamily, transition: "none", ...style }}
    >
      {Array.from({ length: n }, (_, i) => (
        <div key={i} ref={(el) => void (bar.current[i] = el)} style={{ flex: 1, background: colors[i % 2], transform: "scale(0)", ...(vertical ? { marginRight: -1 } : { marginBottom: -1 }), willChange: "transform", transition: "none" }} />
      ))}
      <div ref={text} style={{ position: "absolute", inset: 0, display: "grid", placeContent: "center", textAlign: "center", color: labelColor, fontSize: "clamp(3rem, 11vw, 10rem)", fontWeight: 900, lineHeight: 0.9, letterSpacing: "-0.055em", textTransform: "uppercase", opacity: 0, pointerEvents: "none", transition: "none" }}>
        {label}
      </div>
    </div>
  );
});
