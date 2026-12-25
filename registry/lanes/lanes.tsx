"use client";

/**
 * Lanes: who is doing what right now. Everyone has a lane, the work grows into the line for now, and curves show where it was handed on.
 *
 * The idea comes from Agent Lanes by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, type CSSProperties } from "react";

export type Job = { id: string; lane: string; label: string; start: number; end: number; /** Id of the job it was handed on from. */ from?: string };
export type LanesProps = {
  lanes: { id: string; name: string; color: string }[];
  jobs: Job[];
  /** Seconds that fit on the screen. */
  span?: number;
  /** Seconds to show for each real second. */
  speed?: number;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.lan{box-sizing:border-box;width:100%;color:var(--lan-i);background:var(--lan-p);font-size:16px;letter-spacing:-.01em}
.lan button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.lan :focus-visible{outline:3px solid var(--lan-i);outline-offset:2px}
.lan-map{position:relative;overflow:hidden}
.lan-row{position:relative;height:74px;border-top:1px solid color-mix(in srgb,var(--lan-i) 11%,transparent)}
.lan-row>b{position:absolute;left:0;top:7px;font-size:15px;font-weight:600;z-index:2}
.lan-move{position:absolute;inset:0;will-change:transform}
.lan-move>i{position:absolute;height:34px;box-sizing:border-box;padding:0 12px;border-radius:10px;display:flex;align-items:center;font-style:normal;font-size:15px;font-weight:600;color:#fff;overflow:hidden;white-space:nowrap}
.lan-move svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.lan-move path{fill:none;stroke:var(--lan-i);stroke-width:2.5;stroke-linecap:round;transition:stroke-dashoffset .5s}
.lan-now{position:absolute;top:0;bottom:0;width:3px;border-radius:2px;background:var(--lan-i);z-index:3}
@media (prefers-reduced-motion:reduce){.lan,.lan *{transition:none!important;animation:none!important}}
`;

export function Lanes({ lanes, jobs, span = 14, speed = 1, label = "Work right now", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: LanesProps) {
  const root = useRef<HTMLElement>(null);
  const move = useRef<HTMLDivElement>(null);
  const end = Math.max(...jobs.map((j) => j.end));
  useEffect(() => {
    const el = root.current!;
    const bars = [...el.querySelectorAll<HTMLElement>("[data-job]")];
    const lines = [...el.querySelectorAll<SVGPathElement>("path[data-to]")];
    let [t, last, frame] = [0, 0, 0];
    const NOW = 0.82;
    const draw = () => {
      // On a narrow screen fewer seconds fit, so the words stay readable.
      const fits = Math.min(span, el.clientWidth / 42);
      const px = el.clientWidth / fits;
      const shift = Math.max(0, t - fits * NOW) * px;
      move.current!.style.transform = `translateX(${-shift.toFixed(2)}px)`;
      el.querySelector<HTMLElement>(".lan-now")!.style.transform = `translateX(${(t * px - shift).toFixed(2)}px)`;
      bars.forEach((b) => {
        const j = jobs.find((q) => q.id === b.dataset.job)!;
        b.style.left = `${j.start * px}px`;
        b.style.width = `${Math.max(0, Math.min(t, j.end) - j.start) * px}px`;
        b.style.visibility = t > j.start ? "visible" : "hidden";
        b.style.opacity = t > j.end ? "0.62" : "1";
      });
      lines.forEach((p) => {
        const j = jobs.find((q) => q.id === p.dataset.to)!;
        const a = jobs.find((q) => q.id === j.from)!;
        const y = (id: string) => lanes.findIndex((l) => l.id === id) * 75 + 49;
        const [x0, x1, y0, y1] = [a.end * px - 5, j.start * px + 5, y(a.lane), y(j.lane)];
        const s = Math.sign(y1 - y0) * 17;
        p.setAttribute("d", `M${x0} ${y0 + s}C${x0} ${y1 - s} ${x1} ${y0 + s} ${x1} ${y1 - s}`);
        p.style.strokeDashoffset = t >= j.start ? "0" : "1";
      });
    };
    const size = new ResizeObserver(draw);
    size.observe(el);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = end;
      draw();
      return () => size.disconnect();
    }
    const tick = (n: number) => {
      t = Math.min(end, t + (last ? Math.min(0.05, (n - last) / 1000) * speed : 0));
      last = n;
      draw();
      frame = t < end ? requestAnimationFrame(tick) : 0;
    };
    const eye = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e!.isIntersecting && t < end) frame = requestAnimationFrame(tick);
    });
    eye.observe(el);
    return () => {
      size.disconnect();
      eye.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [jobs, lanes, span, speed, end]);
  return (
    <section ref={root} role="img" aria-label={`${label}. ${jobs.map((j) => `${lanes.find((l) => l.id === j.lane)!.name}: ${j.label}`).join(". ")}`} className={`lan${className ? ` ${className}` : ""}`} style={{ "--lan-i": ink, "--lan-p": paper, "--lan-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-lanes" precedence="default">{CSS}</style>
      <div className="lan-map">
        {lanes.map((l) => <div key={l.id} className="lan-row"><b>{l.name}</b></div>)}
        <div ref={move} className="lan-move">
          {jobs.map((j) => <i key={j.id} data-job={j.id} style={{ top: lanes.findIndex((l) => l.id === j.lane) * 75 + 32, background: lanes.find((l) => l.id === j.lane)!.color }}>{j.label}</i>)}
          <svg>{jobs.filter((j) => j.from).map((j) => <path key={j.id} data-to={j.id} pathLength={1} strokeDasharray="1 1" strokeDashoffset="1" />)}</svg>
        </div>
        <span className="lan-now" />
      </div>
    </section>
  );
}
