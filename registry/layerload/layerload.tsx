"use client";

/**
 * LayerLoad: something large coming down in parts. Every part has its own bar, then it is checked, opened and ready.
 *
 * The idea comes from Model Pull by affectUI. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";

export type LoadPart = { id: string; label: string; /** Megabytes. */ size: number };
export type LayerLoadProps = {
  name: string;
  parts: LoadPart[];
  /** Megabytes each second. */
  speed?: number;
  /** How many come at the same time. */
  together?: number;
  phases?: [string, string, string, string];
  words?: { pause: string; go: string };
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.lyl{box-sizing:border-box;width:100%;color:var(--lyl-i);background:var(--lyl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.lyl *{box-sizing:border-box}
.lyl p,.lyl ul,.lyl ol{margin:0;padding:0;list-style:none}
:where(.lyl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.lyl :focus-visible{outline:3px solid var(--lyl-i);outline-offset:2px}
.lyl{max-width:680px}
.lyl-top{display:flex;align-items:center;gap:14px;margin-bottom:20px}.lyl-top p{font-size:clamp(21px,4vw,28px);font-weight:650;letter-spacing:-.035em;line-height:1.1}.lyl-top p span{display:block;font-size:16px;font-weight:500;letter-spacing:-.01em;margin-top:5px;font-variant-numeric:tabular-nums}
.lyl-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--lyl-i) 8%,transparent)}
.lyl-top .lyl-btn{margin-left:auto}
.lyl li{display:grid;grid-template-columns:minmax(104px,30%) 1fr 108px;align-items:center;gap:14px;height:44px;font-weight:600}.lyl li>span:last-child{text-align:right;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
.lyl-bar{height:14px;border-radius:7px;background:color-mix(in srgb,var(--lyl-i) 6%,var(--lyl-p));overflow:hidden}.lyl-bar i{display:block;height:100%;border-radius:7px;background:var(--lyl-a);transition:background .4s}.lyl-bar i[data-ok]{background:#0b8a5a}
.lyl-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:20px;text-align:center;font-weight:600}
.lyl-steps span{position:relative;overflow:hidden;height:44px;display:grid;place-items:center;border-radius:14px;background:color-mix(in srgb,var(--lyl-i) 6%,var(--lyl-p));transition:color .3s}.lyl-steps span i{position:absolute;inset:0;background:var(--lyl-i);color:var(--lyl-p);display:grid;place-items:center;font-style:normal;font-weight:650}.lyl-steps span b{font-weight:650}
@media (max-width:520px){.lyl li{grid-template-columns:88px 1fr 66px;gap:10px;font-size:15px}.lyl-steps{font-size:15px}}
@media (prefers-reduced-motion:reduce){.lyl,.lyl *{transition:none!important;animation:none!important}}
`;

/** A clock in seconds that runs while the thing is on screen. With reduced motion it is at the end at once. */
function useClock(ref: RefObject<HTMLElement | null>, end: number, speed = 1, on = true) {
  const at = useRef(0);
  const [t, setT] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!on) return;
    let [last, frame] = [0, 0];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (n: number) => {
      at.current = calm ? end : Math.min(end, at.current + (last ? Math.min(0.05, (n - last) / 1000) * speed : 0));
      last = n;
      setT(at.current);
      frame = at.current < end ? requestAnimationFrame(tick) : 0;
    };
    const eye = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e!.isIntersecting && at.current < end) frame = requestAnimationFrame(tick);
    });
    eye.observe(ref.current!);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref, end, speed, on, run]);
  const seek = (s: number) => {
    at.current = s;
    setT(s);
    setRun((r) => r + 1);
  };
  return [t, seek] as const;
}

const mb = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} GB` : `${Math.round(n)} MB`);
/** When each part starts and ends if only a few come at once and they share the line. */
function plan(parts: LoadPart[], together: number, speed: number) {
  const got = parts.map(() => 0);
  const marks: { t: number; got: number[] }[] = [{ t: 0, got: [...got] }];
  let t = 0;
  for (;;) {
    const live = parts.map((p, i) => ({ i, left: p.size - got[i]! })).filter((p) => p.left > 0.001).slice(0, together);
    if (!live.length) return marks;
    const each = speed / live.length;
    const dt = Math.min(...live.map((l) => l.left)) / each;
    live.forEach((l) => (got[l.i]! += dt * each));
    t += dt;
    marks.push({ t, got: [...got] });
  }
}
const CHECK = 1.3;
const OPEN = 1.6;
export function LayerLoad({ name, parts, speed = 420, together = 3, phases = ["Download", "Check", "Open", "Ready"], words = { pause: "Pause", go: "Go on" }, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: LayerLoadProps) {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(true);
  const marks = useMemo(() => plan(parts, together, speed), [parts, together, speed]);
  const down = marks[marks.length - 1]!.t;
  const [t] = useClock(root, down + CHECK + OPEN + 0.3, 1, on);
  const k = Math.max(1, marks.findIndex((m) => m.t >= t));
  const [a, b] = [marks[k - 1]!, marks[k]!];
  const f = Math.min(1, (t - a.t) / (b.t - a.t));
  const got = parts.map((_, i) => (t >= down ? parts[i]!.size : a.got[i]! + (b.got[i]! - a.got[i]!) * f));
  const total = parts.reduce((s, p) => s + p.size, 0);
  const sum = got.reduce((s, g) => s + g, 0);
  const fill = [sum / total, (t - down) / CHECK, (t - down - CHECK) / OPEN, (t - down - CHECK - OPEN) / 0.3].map((q) => Math.min(1, Math.max(0, q)));
  const now = fill.findIndex((q) => q < 1);
  return (
    <section ref={root} aria-label={name} className={`lyl${className ? ` ${className}` : ""}`} style={{ "--lyl-i": ink, "--lyl-p": paper, "--lyl-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-layerload" precedence="default">{CSS}</style>
      <div className="lyl-top"><p>{name}<span>{now === 0 ? `${mb(sum)} of ${mb(total)}, ${Math.ceil(down - t)} s left` : mb(total)}</span></p>{now >= 0 ? <button type="button" className="lyl-btn" onClick={() => setOn(!on)}>{on ? words.pause : words.go}</button> : null}</div>
      <ul>{parts.map((p, i) => {
        const full = got[i]! >= p.size - 0.01;
        const checked = fill[1]! >= (i + 1) / parts.length;
        return <li key={p.id}>{p.label}<div className="lyl-bar"><i data-ok={checked ? "" : undefined} style={{ width: `${(got[i]! / p.size) * 100}%` }} /></div><span>{full ? mb(p.size) : got[i] ? mb(got[i]!) : "Waiting"}</span></li>;
      })}</ul>
      <div className="lyl-steps" role="status" aria-label={now < 0 ? phases[3] : phases[now]}>{phases.map((p, i) => <span key={p}><b>{p}</b><i aria-hidden style={{ clipPath: `inset(0 ${(100 - fill[i]! * 100).toFixed(1)}% 0 0)` }}>{p}</i></span>)}</div>
    </section>
  );
}
