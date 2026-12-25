"use client";

/**
 * Relay: one task passed from hand to hand like a baton. Every tile fills while its owner works, and what they did is written below.
 *
 * The idea comes from Handoff Relay by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type Runner = { id: string; name: string; role: string; color: string; seconds: number; /** What it says while it works. */ notes: string[] };
export type RelayProps = {
  title: string;
  runners: Runner[];
  words?: { pause: string; go: string; again: string };
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rly{box-sizing:border-box;width:100%;color:var(--rly-i);background:var(--rly-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.rly *{box-sizing:border-box}
.rly p,.rly ul,.rly ol{margin:0;padding:0;list-style:none}
:where(.rly) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.rly :focus-visible{outline:3px solid var(--rly-i);outline-offset:2px}
.rly-top{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-bottom:26px}.rly-top p{font-size:21px;font-weight:650;letter-spacing:-.03em;line-height:1.15}
.rly-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--rly-i) 8%,transparent)}
.rly-run{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);text-align:center}
.rly-run>div{display:grid;justify-items:center;line-height:1.2}
.rly-run>div>i{position:relative;overflow:hidden;width:84px;height:84px;margin-bottom:12px;border-radius:26px;background:color-mix(in srgb,var(--rly-i) 6%,var(--rly-p));transition:transform .5s cubic-bezier(.3,1.7,.4,1)}
.rly-run>div[data-on]>i{transform:scale(1.09)}
.rly-run>div>i>u{position:absolute;inset:0;transform-origin:0 100%}
.rly-run>div>i>b{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-size:32px;font-weight:700}
.rly-run>div>b{font-weight:650}.rly-run>div>span{font-size:15px}
.rly-line{position:absolute;top:40px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--rly-i) 12%,transparent);overflow:hidden}.rly-line i{position:absolute;inset:0;transform-origin:0 0}
.rly-baton{position:absolute;top:29px;left:-13px;width:26px;height:26px;border-radius:50%;background:var(--rly-i);box-shadow:0 0 0 5px var(--rly-p);z-index:2}
.rly-log{margin-top:26px;height:160px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end}
.rly-log li{display:flex;align-items:center;gap:11px;flex:none;height:40px;animation:rly-in .4s cubic-bezier(.3,1.3,.4,1) both;transition:opacity .3s}.rly-log li i{flex:none;width:12px;height:12px;border-radius:4px}.rly-log li b{font-weight:650}.rly-log li p{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rly-log li span{margin-left:auto;font-variant-numeric:tabular-nums;font-size:15px;white-space:nowrap}@keyframes rly-in{from{opacity:0;transform:translateY(18px)}}
@media (max-width:560px){.rly-run>div>i{width:58px;height:58px;border-radius:18px}.rly-run>div>i>b{font-size:23px}.rly-line{top:27px}.rly-baton{top:17px;left:-12px;width:24px;height:24px}.rly-run>div>b{font-size:15px}}
@media (prefers-reduced-motion:reduce){.rly,.rly *{transition:none!important;animation:none!important}}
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

const PASS = 0.7;
export function Relay({ title, runners, words = { pause: "Pause", go: "Go on", again: "Again" }, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: RelayProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [on, setOn] = useState(true);
  const starts = runners.map((_, i) => runners.slice(0, i).reduce((a, r) => a + r.seconds + PASS, 0));
  const end = starts[runners.length - 1]! + runners[runners.length - 1]!.seconds;
  const [t, seek] = useClock(root, end, 1, on);
  const over = t >= end;
  const col = w / runners.length;
  const tile = w <= 560 - 0 ? 58 : 84;
  const i = starts.reduce((a, s, k) => (t >= s ? k : a), 0);
  const go = Math.min(1, Math.max(0, (t - starts[i]! - runners[i]!.seconds) / PASS));
  const ease = go * go * (3 - 2 * go);
  const log = runners.flatMap((r, k) => r.notes.map((n, q) => ({ r, n, at: starts[k]! + ((q + 0.4) / r.notes.length) * r.seconds }))).filter((l) => l.at <= t).slice(-5);
  return (
    <section ref={root} aria-label={title} className={`rly${className ? ` ${className}` : ""}`} style={{ "--rly-i": ink, "--rly-p": paper, "--rly-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-relay" precedence="default">{CSS}</style>
      <div className="rly-top"><p>{title}</p><button type="button" className="rly-btn" onClick={() => { if (over) { setOn(true); seek(0); } else setOn(!on); }}>{over ? words.again : on ? words.pause : words.go}</button></div>
      <div className="rly-run">
        {runners.slice(1).map((r, k) => <span key={r.id} className="rly-line" style={{ left: col * (k + 0.5) + tile / 2 + 9, width: Math.max(0, col - tile - 18) }}><i style={{ background: ink, transform: `scaleX(${i > k ? 1 : i === k ? ease : 0})` }} /></span>)}
        {runners.map((r, k) => {
          const p = Math.min(1, Math.max(0, (t - starts[k]!) / r.seconds));
          return <div key={r.id} data-on={p > 0 && p < 1 ? "" : undefined}><i><u style={{ background: r.color, transform: `scaleY(${p.toFixed(3)})` }} /><b style={{ color: p > 0.55 ? "#fff" : ink }}>{r.name[0]}</b></i><b>{r.name}</b><span>{r.role}</span></div>;
        })}
        {go > 0 && go < 1 ? <span className="rly-baton" style={{ transform: `translate(${col * (i + 0.5 + ease)}px,${-Math.sin(ease * Math.PI) * 22}px)` }} /> : null}
      </div>
      <ul className="rly-log">{log.map((l, k) => <li key={l.at} style={{ opacity: k < log.length - 4 ? 0 : 1 }}><i style={{ background: l.r.color }} /><p><b>{l.r.name}</b> {l.n}</p><span>{l.at.toFixed(1)} s</span></li>)}</ul>
    </section>
  );
}
