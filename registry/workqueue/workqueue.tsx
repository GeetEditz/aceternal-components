"use client";

/**
 * WorkQueue: work waiting for a few workers. Jobs glide into a free place, fill up and leave, and a curve shows how long the queue was.
 *
 * The idea comes from Agent Queue by affectUI. This is an independent version of it.
 */

import { Fragment, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type QueueJob = { id: string; label: string; /** Seconds it takes. */ takes: number; fails?: boolean };
export type WorkQueueProps = {
  jobs: QueueJob[];
  workers: { id: string; name: string; color: string }[];
  /** Called when more is asked for. Returns the new jobs. */
  more?: (round: number) => QueueJob[];
  moreText?: string;
  words?: { waiting: string; working: string; done: string; failed: string };
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.wkq{box-sizing:border-box;width:100%;color:var(--wkq-i);background:var(--wkq-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.wkq *{box-sizing:border-box}
.wkq p,.wkq ul,.wkq ol{margin:0;padding:0;list-style:none}
:where(.wkq) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.wkq :focus-visible{outline:3px solid var(--wkq-i);outline-offset:2px}
.wkq-top{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px}.wkq-top div{display:grid}.wkq-top b{font-size:clamp(28px,5vw,40px);font-weight:650;letter-spacing:-.05em;line-height:1.05;font-variant-numeric:tabular-nums}.wkq-top span{font-size:15px}
.wkq-map{position:relative;overflow:hidden}
.wkq-map>b{position:absolute;font-size:15px;font-weight:650}
.wkq-slot{position:absolute;height:44px;border-radius:14px;background:color-mix(in srgb,var(--wkq-i) 6%,var(--wkq-p))}
.wkq-job{position:absolute;left:0;top:0;height:44px;padding:0 14px;border-radius:14px;overflow:hidden;display:flex;align-items:center;font-weight:600;background:color-mix(in srgb,var(--wkq-i) 10%,var(--wkq-p));transition:transform .6s cubic-bezier(.3,1.15,.3,1),width .5s cubic-bezier(.3,1.1,.3,1),opacity .35s,color .2s}
.wkq-job span{position:relative;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wkq-job i{position:absolute;inset:0;padding:0 14px;display:flex;align-items:center;font-style:normal;color:#fff;white-space:nowrap;overflow:hidden}
.wkq-low{display:flex;align-items:flex-end;gap:18px;margin-top:20px}.wkq-low svg{flex:1;width:0;min-width:0;height:76px;overflow:visible}
.wkq-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--wkq-i) 8%,transparent)}
@media (prefers-reduced-motion:reduce){.wkq,.wkq *{transition:none!important;animation:none!important}}
`;

/** How wide the thing is now, in pixels. */
function useWidth(ref: RefObject<HTMLElement | null>, first = 860) {
  const [w, setW] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return w;
}

type Live = QueueJob & { state: "wait" | "work" | "done" | "fail"; slot: number; at: number };
type World = { t: number; jobs: Live[]; depth: number[]; round: number };
const DT = 0.1;
/** One small step of time. */
function next(w: World, places: number): World {
  const t = w.t + DT;
  let jobs = w.jobs.map((j): Live => (j.state === "work" && t - j.at >= j.takes ? { ...j, state: j.fails ? "fail" : "done", at: t } : j));
  for (let s = 0; s < places; s++) {
    // A place rests for a moment after a job has left it.
    if (jobs.some((j) => j.slot === s && (j.state === "work" || (j.state !== "wait" && t - j.at < 0.35)))) continue;
    const k = jobs.findIndex((j) => j.state === "wait");
    if (k >= 0) jobs = jobs.map((j, i) => (i === k ? { ...j, state: "work", slot: s, at: t } : j));
  }
  return { ...w, t, jobs, depth: [...w.depth, jobs.filter((j) => j.state === "wait").length].slice(-240) };
}
const start = (j: QueueJob): Live => ({ ...j, state: "wait", slot: -1, at: 0 });
export function WorkQueue({ jobs, workers, more, moreText = "Add more", words = { waiting: "waiting", working: "working", done: "done", failed: "failed" }, label = "Work in the queue", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: WorkQueueProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [world, setWorld] = useState<World>(() => ({ t: 0, jobs: jobs.map(start), depth: [jobs.length], round: 0 }));
  const count = (s: Live["state"]) => world.jobs.filter((j) => j.state === s).length;
  const busy = count("wait") + count("work") > 0 || world.jobs.some((j) => world.t - j.at < 1);
  const places = workers.length;
  useEffect(() => {
    if (!busy) return;
    let t: ReturnType<typeof setInterval>;
    const eye = new IntersectionObserver(([e]) => {
      clearInterval(t);
      if (e!.isIntersecting) t = setInterval(() => setWorld((q) => next(q, places)), DT * 1000);
    });
    eye.observe(root.current!);
    return () => {
      eye.disconnect();
      clearInterval(t);
    };
  }, [busy, places]);
  const waiting = world.jobs.filter((j) => j.state === "wait");
  const left = w * 0.42;
  const right = w - left - 22;
  const H = Math.max(places * 74, 5 * 52 + 26);
  const most = Math.max(4, ...world.depth);
  const curve = world.depth.map((d, i) => `${i ? "L" : "M"}${((i / Math.max(1, world.depth.length - 1)) * 240).toFixed(1)} ${(74 - (d / most) * 70).toFixed(1)}`).join("");
  const spot = (j: Live) => {
    const i = waiting.indexOf(j);
    if (i >= 0) return { x: 0, y: 26 + Math.min(i, 5) * 52, wide: left, show: i < 5 };
    const y = j.slot * 74 + 26;
    return j.state === "work" ? { x: left + 22, y, wide: right, show: true } : { x: w + 10, y, wide: right, show: false };
  };
  return (
    <section ref={root} aria-label={label} className={`wkq${className ? ` ${className}` : ""}`} style={{ "--wkq-i": ink, "--wkq-p": paper, "--wkq-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-workqueue" precedence="default">{CSS}</style>
      <div className="wkq-top">{([["wait", words.waiting], ["work", words.working], ["done", words.done], ["fail", words.failed]] as const).map(([s, name]) => <div key={s}><b style={s === "fail" && count(s) ? { color: "#d8330f" } : undefined}>{count(s)}</b><span>{name}</span></div>)}</div>
      <div className="wkq-map" style={{ height: H }}>
        <b>{waiting.length > 5 ? `Next, and ${waiting.length - 5} more` : "Next"}</b>
        {workers.map((k, i) => <Fragment key={k.id}><b style={{ left: left + 22, top: i * 74 }}>{k.name}</b><div className="wkq-slot" style={{ left: left + 22, top: i * 74 + 26, width: right }} /></Fragment>)}
        {world.jobs.filter((j) => j.state === "wait" || j.state === "work" || world.t - j.at < 1).map((j) => {
          const s = spot(j);
          const p = j.state === "wait" ? 0 : j.state === "work" ? Math.min(1, (world.t - j.at) / j.takes) : 1;
          return <div key={j.id} className="wkq-job" aria-hidden={s.show ? undefined : true} style={{ width: s.wide, transform: `translate(${s.x}px,${s.y}px)`, opacity: s.show ? 1 : 0 }}><span>{j.label}</span><i aria-hidden style={{ background: j.state === "fail" ? "#d8330f" : (workers[j.slot]?.color ?? accent), clipPath: `inset(0 ${(100 - p * 100).toFixed(1)}% 0 0)`, transition: "clip-path .12s linear" }}>{j.label}</i></div>;
        })}
      </div>
      <div className="wkq-low"><svg viewBox="0 0 240 76" preserveAspectRatio="none" aria-hidden><path d={`M0 76${curve.replace("M", "L")}V76Z`} fill={accent} opacity=".18" /><path d={curve} fill="none" stroke={accent} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
        {more ? <button type="button" className="wkq-btn" onClick={() => setWorld((q) => ({ ...q, round: q.round + 1, jobs: [...q.jobs, ...more(q.round + 1).map(start)] }))}>{moreText}</button> : null}</div>
    </section>
  );
}
