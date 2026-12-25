"use client";

/**
 * FanOut: one big job handed to many workers. Every piece is a cell that fills when it is done, and a failed one is tried again.
 *
 * The idea comes from Fan-out Grid by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type FanOutProps = {
  /** Number of pieces. */
  total: number;
  /** Pieces that fail the first time. */
  failing?: number[];
  /** Workers at the same time. */
  workers?: number;
  /** Seconds for one piece, more or less. */
  pace?: number;
  words?: { done?: string; working?: string; again?: string };
  onDone?: () => void;
  alarm?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.fan{box-sizing:border-box;width:100%;color:var(--fan-i);background:var(--fan-p);font-size:16px;letter-spacing:-.01em}
.fan button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.fan :focus-visible{outline:3px solid var(--fan-i);outline-offset:2px}
.fan-top{display:flex;align-items:baseline;gap:10px;margin:0 0 18px;flex-wrap:wrap}
.fan-top b{font-size:52px;line-height:1;font-weight:650;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.fan-top span:last-child{margin-left:auto;font-variant-numeric:tabular-nums}
.fan canvas{display:block;width:100%}
@media (prefers-reduced-motion:reduce){.fan,.fan *{transition:none!important;animation:none!important}}
`;

export function FanOut({ total, failing = [], workers = 12, pace = 0.5, words, onDone, alarm = "#ff4b2b", label = "Pieces", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: FanOutProps) {
  const w = { done: "done", working: "at work", again: "tried again", ...words };
  const canvas = useRef<HTMLCanvasElement>(null);
  const [n, setN] = useState({ done: 0, busy: 0, again: 0 });
  const end = useRef(onDone);
  useEffect(() => void (end.current = onDone));
  const bad = failing.join();
  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fails = new Set(bad.split(",").filter(Boolean).map(Number));
    // 0 waiting, 1 at work, 2 failed, 3 done
    const cells = Array.from({ length: total }, (_, i) => ({ s: calm ? 3 : 0, t: calm ? -9 : 0, end: 0, tries: 0, i }));
    const queue = cells.map((c) => c.i);
    let [clock, last, frame, shown] = [0, 0, 0, ""];
    const random = (i: number) => Math.abs(Math.sin(i * 78.233) * 43758.5) % 1;
    const draw = () => {
      const wide = el.clientWidth;
      const cols = Math.max(12, Math.min(40, Math.floor(wide / 17)));
      const step = (wide + 4) / cols;
      const high = Math.ceil(total / cols) * step - 4;
      const d = Math.min(2, devicePixelRatio || 1);
      if (el.width !== Math.round(wide * d) || el.height !== Math.round(high * d)) {
        el.width = Math.round(wide * d);
        el.height = Math.round(high * d);
        el.style.height = `${high}px`;
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, wide, high);
      cells.forEach((c) => {
        const age = clock - c.t;
        const full = step - 4;
        let size = full;
        g.globalAlpha = c.s === 0 ? 0.1 : 1;
        g.fillStyle = c.s === 0 ? ink : c.s === 2 ? alarm : accent;
        if (c.s === 1) size = full * (0.42 + 0.14 * Math.sin(clock * 9 + c.i));
        if (c.s === 3) size = full * Math.min(1, 1 - Math.exp(-age * 11) * Math.cos(age * 16) * 0.55);
        const x = (c.i % cols) * step + full / 2;
        const y = Math.floor(c.i / cols) * step + full / 2;
        if (c.s === 1) {
          g.globalAlpha = 0.1;
          g.beginPath();
          g.roundRect(x - full / 2, y - full / 2, full, full, full * 0.26);
          g.fill();
          g.globalAlpha = 1;
        }
        g.beginPath();
        g.roundRect(x - size / 2, y - size / 2, size, size, size * 0.26);
        g.fill();
      });
    };
    const tell = () => {
      const v = { done: cells.filter((c) => c.s === 3).length, busy: cells.filter((c) => c.s === 1).length, again: cells.filter((c) => c.tries > 1).length };
      const k = JSON.stringify(v);
      if (k !== shown) setN(v);
      shown = k;
      return v;
    };
    const tick = (t: number) => {
      clock += last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      cells.forEach((c) => {
        if (c.s !== 1 || clock < c.end) return;
        const failed = c.tries === 1 && fails.has(c.i);
        [c.s, c.t] = [failed ? 2 : 3, clock];
        if (failed) queue.push(c.i);
      });
      let busy = cells.filter((c) => c.s === 1).length;
      while (busy < workers && queue.length && (cells[queue[0]!]!.s !== 2 || clock - cells[queue[0]!]!.t > 0.5)) {
        const c = cells[queue.shift()!]!;
        c.tries++;
        [c.s, c.t, c.end] = [1, clock, clock + pace * (0.5 + random(c.i + c.tries * 99) * 1.3)];
        busy++;
      }
      draw();
      const v = tell();
      const rest = v.done === total && cells.every((c) => clock - c.t > 0.8);
      if (rest) end.current?.();
      frame = rest ? 0 : requestAnimationFrame(tick);
    };
    const size = new ResizeObserver(draw);
    size.observe(el);
    let finished = calm;
    const eye = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      finished ||= cells.every((c) => c.s === 3);
      if (e!.isIntersecting && !finished) frame = requestAnimationFrame(tick);
      else if (calm) tell();
    });
    eye.observe(el);
    return () => {
      size.disconnect();
      eye.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [total, bad, workers, pace, ink, accent, alarm]);
  return (
    <section aria-label={label} className={`fan${className ? ` ${className}` : ""}`} style={{ "--fan-i": ink, "--fan-p": paper, "--fan-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-fanout" precedence="default">{CSS}</style>
      <p className="fan-top"><b>{n.done}</b><span>of {total} {w.done}</span><span>{n.busy ? `${n.busy} ${w.working}` : ""}{n.again ? `${n.busy ? ", " : ""}${n.again} ${w.again}` : ""}</span></p>
      <canvas ref={canvas} role="img" aria-label={`${n.done} of ${total} ${w.done}`} />
    </section>
  );
}
