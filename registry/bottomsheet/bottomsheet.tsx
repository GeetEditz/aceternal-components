"use client";

/**
 * BottomSheet: a sheet you pull up from below. One flick carries it from a small strip to full height and straight on into the list, without a break.
 *
 * The idea comes from Apple Maps. This is an independent version of it.
 */

import { useCallback, useEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type BottomSheetProps = {
  /** What lies in the sheet. */
  children: ReactNode;
  /** What lies behind it, such as a map. */
  behind?: ReactNode;
  /** Where it can rest, from low to high: pixels, or a part of the height up to 1. */
  stops?: number[];
  /** Number of the stop it rests at. */
  value: number;
  onChange: (stop: number) => void;
  /** Height of the whole area. */
  height?: number | string;
  /** Name for screen readers. */
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.bsh{box-sizing:border-box;width:100%;color:var(--bsh-i);background:var(--bsh-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.bsh *{box-sizing:border-box}
.bsh p,.bsh ul,.bsh ol{margin:0;padding:0;list-style:none}
:where(.bsh) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.bsh :focus-visible{outline:3px solid var(--bsh-i);outline-offset:2px}
.bsh{position:relative;overflow:hidden;isolation:isolate}.bsh-b{position:absolute;inset:0;background:#e9ebee}.bsh-b>*{display:block;width:100%;height:100%}.bsh-d{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}
.bsh-s{position:absolute;left:0;right:0;top:0;max-width:640px;margin:0 auto;background:var(--bsh-p);border-radius:26px 26px 0 0;box-shadow:0 -1px 0 color-mix(in srgb,var(--bsh-i) 9%,transparent),0 -12px 40px #0000001f;touch-action:none;user-select:none;-webkit-user-select:none;will-change:transform;overflow:hidden}
.bsh-h{position:relative;z-index:1;display:block;width:100%;height:34px;padding:0;border:0;background:var(--bsh-p);cursor:grab;border-radius:26px 26px 0 0;outline-offset:-5px!important}.bsh-h:active{cursor:grabbing}.bsh-h::before{content:"";position:absolute;left:50%;top:11px;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:color-mix(in srgb,var(--bsh-i) 30%,var(--bsh-p));transition:width .25s,margin .25s}.bsh-h:hover::before{width:60px;margin-left:-30px}
.bsh-c{position:absolute;left:0;right:0;top:34px;bottom:0;overflow:hidden}.bsh-c>div{will-change:transform}
@media (prefers-reduced-motion:reduce){.bsh,.bsh *{transition:none!important;animation:none!important}}
`;

export function BottomSheet({ children, behind, stops = [0.2, 0.5, 0.94], value, onChange, height = 640, label = "Sheet", ink = "#111113", paper = "#ffffff", className, style }: BottomSheetProps) {
  const root = useRef<HTMLDivElement>(null), sheet = useRef<HTMLDivElement>(null), clip = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null), dim = useRef<HTMLDivElement>(null);
  // One number for everything: up to the highest stop it moves the sheet, beyond that it moves the list.
  const at = useRef({ p: -1, v: 0, goal: 0, raf: 0, last: 0, free: false });
  const hand = useRef<{ y: number; p: number; far: boolean; trail: [number, number][] } | null>(null);
  const skip = useRef(false);
  const live = useRef({ value, onChange, stops });
  useEffect(() => { live.current = { value, onChange, stops }; });
  const size = useCallback(() => { const H = root.current!.clientHeight, list = live.current.stops.map((s) => (s <= 1 ? s * H : Math.min(s, H))), top = list.at(-1)!; return { H, list, top, end: top + Math.max(0, inner.current!.offsetHeight - (top - 34)) }; }, []);
  const paint = useCallback(() => {
    const { H, list, top } = size(), { p } = at.current, up = Math.min(p, top);
    sheet.current!.style.height = `${top + 80}px`;
    clip.current!.style.bottom = "80px";
    sheet.current!.style.transform = `translateY(${(H - up).toFixed(2)}px)`;
    inner.current!.style.transform = p > top ? `translateY(${(top - p).toFixed(2)}px)` : "";
    const second = list.at(-2) ?? list[0]!;
    dim.current!.style.opacity = (Math.max(0, Math.min(1, (p - second) / Math.max(1, top - second))) * 0.28).toFixed(3);
  }, [size]);
  const run = useCallback((goal: number, v = 0) => {
    const s = at.current;
    s.goal = goal;
    if (v) s.v = v;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { s.p = goal; s.v = 0; paint(); return; }
    if (s.raf) return;
    s.last = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.03, s.last ? (t - s.last) / 1000 : 0.016);
      s.last = t;
      for (let i = 0; i < 4; i++) { s.v += ((s.goal - s.p) * 210 - s.v * 27) * (dt / 4); s.p += s.v * (dt / 4); }
      const still = Math.abs(s.goal - s.p) < 0.3 && Math.abs(s.v) < 4;
      if (still) { s.p = s.goal; s.v = 0; }
      paint();
      s.raf = still ? 0 : requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [paint]);
  const settle = useCallback((aim: number, v = 0) => {
    const { list, top, end } = size();
    let goal: number, stop: number;
    if (aim >= top) { goal = Math.min(end, aim); stop = list.length - 1; }
    else { stop = list.reduce((b, s, i) => (Math.abs(s - aim) < Math.abs(list[b]! - aim) ? i : b), 0); goal = list[stop]!; }
    run(goal, v);
    if (stop !== live.current.value) live.current.onChange(stop);
  }, [run, size]);
  useEffect(() => {
    const { list, top } = size(), s = at.current;
    if (s.p < 0) { s.p = list[value]!; paint(); return; }
    // Told from outside where to go. In the list it stays where it is.
    if (!hand.current && !(value === list.length - 1 && s.goal >= top) && s.goal !== list[value]) run(list[value]!);
  }, [value, paint, run, size]);
  useEffect(() => {
    const s = at.current, box = root.current!;
    const o = new ResizeObserver(() => { const { list, top, end } = size(); if (hand.current) return paint(); const to = live.current.value === list.length - 1 ? Math.max(top, Math.min(end, s.goal)) : list[live.current.value]!; if (Math.abs(to - s.goal) > 0.5) { cancelAnimationFrame(s.raf); s.raf = 0; s.p = s.goal = to; s.v = 0; } paint(); });
    o.observe(box);
    o.observe(inner.current!);
    let idle = 0;
    const el = sheet.current!;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const { list, end } = size(), d = e.deltaMode ? e.deltaY * 32 : e.deltaY, to = Math.max(list[0]!, Math.min(end, s.goal + d));
      if (to === s.goal) return;
      e.preventDefault();
      run(to);
      clearTimeout(idle);
      idle = window.setTimeout(() => settle(s.goal + (s.goal < size().top ? Math.sign(d) * 40 : 0)), 130);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { o.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; clearTimeout(idle); el.removeEventListener("wheel", wheel); };
  }, [paint, run, settle, size]);
  const move = (e: globalThis.PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    if (!h.far) { if (Math.abs(e.clientY - h.y) < 6) return; h.far = true; h.y += Math.sign(e.clientY - h.y) * 6; sheet.current!.setPointerCapture(e.pointerId); }
    const { list, end } = size(), raw = h.p + h.y - e.clientY, lo = list[0]!;
    at.current.p = raw < lo ? lo - (lo - raw) * 0.3 : raw > end ? end + (raw - end) * 0.3 : raw;
    h.trail = [...h.trail.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientY]];
    paint();
  };
  const up = (e: globalThis.PointerEvent) => {
    const h = hand.current, s = at.current;
    hand.current = null;
    if (!h) return;
    if (!h.far) return settle(s.p);
    skip.current = true;
    const [t0, y0] = h.trail[0]!, dt = (e.timeStamp - t0) / 1000, v = dt > 0.008 ? Math.max(-5000, Math.min(5000, (y0 - e.clientY) / dt)) : 0, { top } = size();
    settle(s.p + v * (s.p > top ? 0.42 : 0.2), v);
  };
  const down = (e: PointerEvent) => { skip.current = false; if (e.button || (e.target as HTMLElement).closest("input,textarea,select")) return; const s = at.current; cancelAnimationFrame(s.raf); const moving = s.raf && Math.abs(s.v) > 60; s.raf = 0; s.v = 0; hand.current = { y: e.clientY, p: s.p, far: false, trail: [[e.timeStamp, e.clientY]] }; if (moving) skip.current = true;
    // Listen on the whole page: a quick pull leaves the sheet before it starts to follow.
    const stop = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", done); removeEventListener("pointercancel", done); }, done = (n: globalThis.PointerEvent) => { stop(); up(n); };
    addEventListener("pointermove", move); addEventListener("pointerup", done); addEventListener("pointercancel", done);
  };
  const go = (d: number) => { const to = Math.max(0, Math.min(stops.length - 1, value + d)); if (to !== value) onChange(to); };
  const keys = (e: KeyboardEvent) => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); if (d < 0 && at.current.goal > size().top) run(size().top); else go(d); } };
  return (
    <div ref={root} className={`bsh${className ? ` ${className}` : ""}`} style={{ height, "--bsh-i": ink, "--bsh-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-bottomsheet" precedence="default">{CSS}</style>
      <div className="bsh-b">{behind}</div>
      <div ref={dim} className="bsh-d" />
      <div ref={sheet} className="bsh-s" role="region" aria-label={label} style={{ transform: "translateY(100%)" }} onPointerDown={down} onClickCapture={(e) => { if (skip.current) { skip.current = false; e.stopPropagation(); e.preventDefault(); } }}>
        <button type="button" className="bsh-h" aria-label={`${label}, size ${value + 1} of ${stops.length}`} onKeyDown={keys} onClick={() => (value === stops.length - 1 ? (run(size().list[0]!), onChange(0)) : go(1))} />
        <div ref={clip} className="bsh-c" onScroll={(e) => { e.currentTarget.scrollTop = 0; }} onFocus={(e) => {
          // Moving through the list with Tab brings what is focused into view.
          if (!(e.target as HTMLElement).matches(":focus-visible")) return;
          clip.current!.scrollTop = 0;
          const r = (e.target as HTMLElement).getBoundingClientRect(), i = inner.current!.getBoundingClientRect(), y = r.top - i.top, { top, end } = size(), view = top - 34, off = Math.max(0, at.current.goal - top);
          const to = y < off + 8 ? y - 8 : y + r.height > off + view - 8 ? y + r.height - view + 8 : off;
          settle(Math.max(top, Math.min(end, top + Math.max(0, to))));
        }}><div ref={inner}>{children}</div></div>
      </div>
    </div>
  );
}
