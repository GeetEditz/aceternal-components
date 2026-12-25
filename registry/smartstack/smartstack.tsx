"use client";

/*
  SmartStack: several tiles in the place of one. Swipe up or down: the next one slides over while the last one sinks
  back. It can turn by itself. Self-contained: React only.
  The idea comes from Smart Stack on the iPhone. This is an independent version of it.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type StackTile = { id: string; /** Name for screen readers. */ label: string; content: ReactNode };
export type SmartStackProps = {
  tiles: StackTile[];
  /** Seconds until it turns by itself. 0 turns only by hand. */
  seconds?: number;
  onChange?: (id: string) => void;
  radius?: number;
  label?: string;
  /** Colour of the dots. */
  ink?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.sst{position:relative;width:100%;height:100%;border-radius:var(--sst-r);touch-action:pan-x;cursor:grab;outline:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.sst[data-hand]{cursor:grabbing}
.sst-well{position:absolute;inset:0;overflow:hidden;border-radius:inherit;isolation:isolate}
.sst-tile{position:absolute;inset:0;border-radius:var(--sst-r);overflow:hidden;will-change:transform}
.sst-tile>*{border-radius:var(--sst-r)}
.sst:focus-visible .sst-well{outline:3px solid var(--sst-i);outline-offset:4px}
.sst-dots{position:absolute;left:100%;top:50%;translate:0 -50%;display:flex;flex-direction:column}
.sst-dots button{all:unset;width:28px;height:18px;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sst-dots i{width:7px;height:7px;border-radius:4px;background:var(--sst-i);opacity:.36;transition:height .35s cubic-bezier(.2,.9,.25,1),opacity .2s}
.sst-dots button[aria-current]{height:28px}.sst-dots button[aria-current] i{height:20px;opacity:1}
.sst-dots button:focus-visible i{outline:3px solid var(--sst-i);outline-offset:3px}
@media(prefers-reduced-motion:reduce){.sst *{transition-duration:.01s!important}}
`;
export function SmartStack({ tiles, seconds = 0, onChange, radius = 30, label = "Stack", ink = "#0c0c0e", className, style }: SmartStackProps) {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const n = tiles.length;
  const s = useRef({ p: 0, v: 0, goal: 0, frame: 0, last: 0, hand: false });

  const draw = useCallback(() => {
    const { p } = s.current;
    root.current!.querySelectorAll<HTMLElement>(".sst-tile").forEach((el, i) => {
      const d = i - p;
      el.style.visibility = Math.abs(d) >= 0.999 ? "hidden" : "visible";
      // The later one lies on top and slides; the earlier one sinks back under it.
      el.style.transform = d >= 0 ? `translate3d(0,${(d * 103).toFixed(3)}%,0)` : `translate3d(0,${(d * 9).toFixed(3)}%,0) scale(${(1 + d * 0.16).toFixed(4)})`;
      el.style.filter = d < 0 ? `brightness(${(1 + d * 0.45).toFixed(3)})` : "";
    });
  }, []);
  const run = useCallback(() => {
    const q = s.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches && !q.hand) q.p = q.goal;
    if (q.frame) return;
    q.last = 0;
    const tick = (t: number) => {
      let dt = q.last ? Math.min(0.05, (t - q.last) / 1000) : 1 / 60;
      q.last = t;
      if (!q.hand) {
        const k = Math.ceil(dt / 0.008);
        dt /= k;
        for (let i = 0; i < k; i++) {
          q.v += ((q.goal - q.p) * 150 - q.v * 22) * dt;
          q.p += q.v * dt;
        }
      }
      const still = !q.hand && Math.abs(q.goal - q.p) < 0.0006 && Math.abs(q.v) < 0.01;
      if (still) [q.p, q.v] = [q.goal, 0];
      draw();
      q.frame = still || q.hand ? 0 : requestAnimationFrame(tick);
    };
    q.frame = requestAnimationFrame(tick);
  }, [draw]);
  const go = useCallback(
    (i: number) => {
      const to = Math.min(n - 1, Math.max(0, i));
      s.current.goal = to;
      run();
      setAt(to);
      if (to !== at) onChange?.(tiles[to]!.id);
    },
    [n, at, run, onChange, tiles],
  );
  useEffect(() => {
    draw();
    const q = s.current;
    return () => {
      cancelAnimationFrame(q.frame);
      q.frame = 0;
    };
  }, [draw, n]);

  // Turns by itself only while it is seen and nobody touches it.
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.6 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seconds || busy || !seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(at === n - 1 ? 0 : at + 1), seconds * 1000);
    return () => clearTimeout(t);
  }, [seconds, busy, seen, at, n, go]);

  const hand = useRef<null | { id: number; y: number; p: number; on: boolean; last: number; time: number; speed: number }>(null);
  const skip = useRef(false);
  return (
    <div
      ref={root}
      className={`sst ${className ?? ""}`}
      role="group"
      aria-roledescription="stack"
      aria-label={`${label}: ${tiles[at]?.label}, ${at + 1} of ${n}`}
      tabIndex={0}
      style={{ "--sst-r": `${radius}px`, "--sst-i": ink, ...style } as CSSProperties}
      onPointerEnter={() => setBusy(true)}
      onPointerLeave={() => !hand.current && setBusy(false)}
      onFocus={() => setBusy(true)}
      onBlur={() => setBusy(false)}
      onKeyDown={(e) => {
        const by = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[e.key];
        if (!by || e.target !== e.currentTarget) return;
        e.preventDefault();
        go(at + by);
      }}
      onPointerDown={(e) => {
        skip.current = false;
        if (e.button || (e.target as Element).closest(".sst-dots")) return;
        hand.current = { id: e.pointerId, y: e.clientY, p: s.current.p, on: false, last: e.clientY, time: e.timeStamp, speed: 0 };
      }}
      onPointerMove={(e) => {
        const h = hand.current;
        if (!h || h.id !== e.pointerId) return;
        const dy = h.y - e.clientY;
        if (!h.on) {
          if (Math.abs(dy) < 6) return;
          h.on = skip.current = true;
          s.current.hand = true;
          root.current!.setPointerCapture(e.pointerId);
          root.current!.dataset.hand = "";
        }
        const dt = Math.max(1, e.timeStamp - h.time);
        h.speed = h.speed * 0.6 + ((h.last - e.clientY) / dt) * 0.4;
        [h.last, h.time] = [e.clientY, e.timeStamp];
        const raw = h.p + dy / root.current!.clientHeight;
        s.current.p = raw < 0 ? raw * 0.25 : raw > n - 1 ? n - 1 + (raw - n + 1) * 0.25 : raw;
        run();
      }}
      onPointerUp={(e) => {
        const h = hand.current;
        hand.current = null;
        if (!h?.on) return;
        delete root.current!.dataset.hand;
        const q = s.current;
        q.hand = false;
        const speed = e.timeStamp - h.time > 90 ? 0 : h.speed;
        q.v = Math.max(-9, Math.min(9, (speed * 1000) / root.current!.clientHeight));
        const from = Math.round(h.p);
        go(Math.abs(speed) > 0.35 ? from + Math.sign(speed) : Math.max(from - 1, Math.min(from + 1, Math.round(q.p))));
        if (e.pointerType !== "mouse") setBusy(false);
      }}
      onPointerCancel={() => {
        hand.current = null;
        delete root.current!.dataset.hand;
        s.current.hand = false;
        go(Math.round(s.current.p));
        setBusy(false);
      }}
      onClickCapture={(e) => {
        if (!skip.current) return;
        skip.current = false;
        e.stopPropagation();
        e.preventDefault();
      }}
    >
      <style href="aceternal-smartstack" precedence="default">
        {CSS}
      </style>
      <div className="sst-well">
        {tiles.map((t, i) => (
          <div key={t.id} className="sst-tile" inert={i !== at} aria-hidden={i !== at} style={{ zIndex: i, visibility: i ? "hidden" : undefined }}>
            {t.content}
          </div>
        ))}
      </div>
      <div className="sst-dots">
        {tiles.map((t, i) => (
          <button key={t.id} type="button" aria-label={t.label} aria-current={i === at ? "true" : undefined} onClick={() => go(i)}>
            <i />
          </button>
        ))}
      </div>
    </div>
  );
}
