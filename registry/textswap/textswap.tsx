"use client";

import { Children, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
  TextSwap: one word in a sentence that keeps changing. The old one drops away, the next comes down into its place,
  and the rest of the line glides along to make room. React only.
*/

export type TextSwapProps = {
  /** What to go through: words, or small elements, one after the other. */
  children: ReactNode;
  /** Seconds each one stays. */
  interval?: number;
  /** Turn it off to hold the one that is shown. It always rests off screen and in a hidden tab. */
  play?: boolean;
  /** What screen readers say instead of every change. The first one, if left out. */
  label?: string;
  /** Called with the number of the new one, from 0. */
  onChange?: (index: number) => void;
  className?: string;
  style?: CSSProperties;
};

/** A spring without a bounce, as a CSS easing. */
const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.3) * Math.exp(-i * 0.3)).toFixed(4))).join()})`;

const CSS = `
.txs{position:relative;display:inline-grid;white-space:nowrap;vertical-align:baseline}
.txs>span{display:inline-block;width:max-content}
.txs>.txs-r{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.txs>.txs-i{animation:txs-i .62s ${SPRING} .12s backwards}
.txs>.txs-o{position:absolute;left:0;top:0;pointer-events:none;animation:txs-o .2s ease-out forwards}
@keyframes txs-i{from{transform:translateY(-.25em);opacity:0;filter:blur(2px)}}
@keyframes txs-o{to{transform:translateY(.25em);opacity:0;filter:blur(2px)}}
@media (prefers-reduced-motion:reduce){@keyframes txs-i{from{opacity:0}}@keyframes txs-o{to{opacity:0}}}
`;

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function TextSwap({ children, interval = 2, play = true, label, onChange, className, style }: TextSwapProps) {
  const items = Children.toArray(children), count = items.length;
  const box = useRef<HTMLSpanElement>(null);
  const width = useRef(0);
  const tell = useRef(onChange);
  const [[now, last], set] = useState<[number, number | null]>([0, null]);

  useEffect(() => { tell.current = onChange; }, [onChange]);

  useEffect(() => {
    if (!play || count < 2) return;
    let timer = 0, seen = false, at = now;
    const next = () => {
      width.current = parseFloat(getComputedStyle(box.current!).width);
      const was = at;
      at = (at + 1) % count;
      set([at, was]);
      tell.current?.(at);
    };
    const check = () => { clearInterval(timer); if (seen && !document.hidden) timer = window.setInterval(next, Math.max(0.5, interval) * 1000); };
    const io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; check(); });
    io.observe(box.current!);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); io.disconnect(); document.removeEventListener("visibilitychange", check); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it goes on from the one that is shown
  }, [play, interval, count]);

  // The line makes room at the same pace as the word comes in.
  useBefore(() => {
    const el = box.current;
    if (!el || last === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = el.animate([{ width: `${width.current}px` }, { width: getComputedStyle(el).width }], { duration: 620, easing: SPRING });
    return () => move.cancel();
  }, [now, last]);

  return (
    <span ref={box} className={`txs${className ? ` ${className}` : ""}`} style={style}>
      <style href="txs" precedence="default">{CSS}</style>
      <span className="txs-r">{label ?? items[0]}</span>
      {last !== null && last < count ? <span key={`o${last}-${now}`} aria-hidden className="txs-o">{items[last]}</span> : null}
      <span key={`i${now}`} aria-hidden className={last === null ? undefined : "txs-i"}>{items[now] ?? items[0]}</span>
    </span>
  );
}
