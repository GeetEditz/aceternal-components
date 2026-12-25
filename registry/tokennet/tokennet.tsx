"use client";

/**
 * TokenNet: several people or agents who wait for each other. A step starts only when everything it needs has come in, and some steps wait for you.
 *
 * The idea comes from Petri Net by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type NetPlace = { id: string; label: string; /** Place on the map, 0 to 1. */ x: number; y: number; /** Is there something in it at the start? */ full?: boolean };
export type NetStep = { id: string; label: string; who: string; color: string; x: number; y: number; needs: string[]; gives: string[]; seconds: number; /** Waits for a press. */ ask?: string };
export type TokenNetProps = {
  places: NetPlace[];
  steps: NetStep[];
  height?: number;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.tkn{box-sizing:border-box;width:100%;color:var(--tkn-i);background:var(--tkn-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.tkn *{box-sizing:border-box}
.tkn p,.tkn ul,.tkn ol{margin:0;padding:0;list-style:none}
:where(.tkn) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.tkn :focus-visible{outline:3px solid var(--tkn-i);outline-offset:2px}
.tkn-map{position:relative}.tkn-map svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.tkn-map path{fill:none;stroke-width:2.5;stroke:color-mix(in srgb,var(--tkn-i) 12%,transparent)}.tkn-map path[data-hot]{stroke-width:4.5;stroke-linecap:round;animation:tkn-run .6s cubic-bezier(.4,0,.2,1) both}@keyframes tkn-run{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.tkn-place{position:absolute;width:104px;margin:-17px 0 0 -52px;display:grid;justify-items:center;gap:5px;text-align:center;font-size:15px;line-height:1.15;font-weight:500}.tkn-place>span{background:var(--tkn-p);padding:0 4px}
.tkn-place>i{width:34px;height:34px;border-radius:50%;background:var(--tkn-p);border:2.5px solid color-mix(in srgb,var(--tkn-i) 40%,var(--tkn-p));display:grid;place-items:center}.tkn-place>i::after{content:"";width:18px;height:18px;border-radius:50%;background:var(--tkn-i);transform:scale(0);transition:transform .45s cubic-bezier(.3,1.9,.4,1)}.tkn-place[data-full]>i::after{transform:none}.tkn-place[data-full]>i{border-color:var(--tkn-i)}
.tkn-step{position:absolute;transform:translate(-50%,-50%);width:158px;min-height:72px;padding:11px 14px;border-radius:18px;background:color-mix(in srgb,var(--tkn-i) 6%,var(--tkn-p));overflow:hidden;display:grid;align-content:center;line-height:1.2;transition:box-shadow .3s}
.tkn-step>*{position:relative}.tkn-step b{font-weight:650}.tkn-step span{font-size:15px}
.tkn-step>u{position:absolute;inset:0;transform-origin:0 0;background:var(--c);transform:scaleX(0)}.tkn-step[data-s=run]>u{animation:tkn-fill var(--s) linear both}@keyframes tkn-fill{to{transform:none}}.tkn-step[data-s=done]>u{transform:none}.tkn-step[data-s=done]{color:#fff}
.tkn-step[data-s=run]{box-shadow:0 0 0 3px var(--c)}
.tkn-step button{height:44px;margin:7px -5px -2px;border:0;border-radius:14px;background:var(--tkn-i);color:var(--tkn-p);font-weight:650;font-size:15px;cursor:pointer;animation:tkn-in .4s cubic-bezier(.3,1.5,.4,1) both}@keyframes tkn-in{from{opacity:0;transform:scale(.8)}}
@media (max-width:640px){.tkn-step{width:132px}}
@media (prefers-reduced-motion:reduce){.tkn,.tkn *{transition:none!important;animation:none!important}}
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

type World = { full: string[]; run: string[]; done: string[] };
export function TokenNet({ places, steps, height = 430, label = "Who waits for whom", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: TokenNetProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [seen, setSeen] = useState(false);
  const [world, setWorld] = useState<World>(() => ({ full: places.filter((p) => p.full).map((p) => p.id), run: [], done: [] }));
  const ready = (s: NetStep, q: World) => !q.run.includes(s.id) && !q.done.includes(s.id) && s.needs.every((n) => q.full.includes(n));
  const begin = (s: NetStep) => setWorld((q) => (ready(s, q) ? { ...q, full: q.full.filter((f) => !s.needs.includes(f)), run: [...q.run, s.id] } : q));
  const finish = (s: NetStep) => setWorld((q) => (q.run.includes(s.id) ? { full: [...q.full, ...s.gives], run: q.run.filter((r) => r !== s.id), done: [...q.done, s.id] } : q));
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => { if (e!.isIntersecting) setSeen(true); }, { threshold: 0.2 });
    eye.observe(root.current!);
    return () => eye.disconnect();
  }, []);
  // Whatever has all it needs starts by itself, a moment later, unless a person must say so.
  const next = steps.find((s) => !s.ask && ready(s, world));
  useEffect(() => {
    if (!seen || !next) return;
    const t = setTimeout(() => begin(next), 420);
    return () => clearTimeout(t);
  });
  const tall = w < 700;
  // On a narrow screen the map is turned, so it runs from top to bottom.
  const at = (p: { x: number; y: number }) => (tall ? { x: 72 + p.y * (w - 144), y: 40 + p.x * 860 } : { x: 54 + p.x * (w - 108), y: 50 + p.y * (height - 110) });
  const spot = new Map([...places, ...steps].map((p) => [p.id, at(p)]));
  const line = (a: string, b: string) => {
    const [p, q] = [spot.get(a)!, spot.get(b)!];
    if (tall) { const m = (p.y + q.y) / 2; return `M${p.x} ${p.y}C${p.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`; }
    const m = (p.x + q.x) / 2;
    return `M${p.x} ${p.y}C${m} ${p.y} ${m} ${q.y} ${q.x} ${q.y}`;
  };
  return (
    <section ref={root} aria-label={label} className={`tkn${className ? ` ${className}` : ""}`} style={{ "--tkn-i": ink, "--tkn-p": paper, "--tkn-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-tokennet" precedence="default">{CSS}</style>
      <div className="tkn-map" style={{ height: tall ? 950 : height }}>
        <svg aria-hidden>{steps.flatMap((s) => [...s.needs.map((n) => ({ s, d: line(n, s.id), k: n + s.id, hot: world.run.includes(s.id) || world.done.includes(s.id) })), ...s.gives.map((g) => ({ s, d: line(s.id, g), k: s.id + g, hot: world.done.includes(s.id) }))]).map((l) => <g key={l.k}><path d={l.d} />{l.hot ? <path data-hot="" d={l.d} pathLength={1} strokeDasharray="1 1" stroke={l.s.color} style={{ stroke: l.s.color }} /> : null}</g>)}</svg>
        {places.map((p) => <div key={p.id} className="tkn-place" data-full={world.full.includes(p.id) ? "" : undefined} style={{ left: spot.get(p.id)!.x, top: spot.get(p.id)!.y }}><i /><span>{p.label}</span></div>)}
        {steps.map((s) => <Step key={s.id} s={s} state={world.done.includes(s.id) ? "done" : world.run.includes(s.id) ? "run" : ready(s, world) ? "ready" : "wait"} have={s.needs.filter((n) => world.full.includes(n)).length} at={spot.get(s.id)!} onBegin={begin} onFinish={finish} />)}
      </div>
    </section>
  );
}
function Step({ s, state, have, at, onBegin, onFinish }: { s: NetStep; state: string; have: number; at: { x: number; y: number }; onBegin: (s: NetStep) => void; onFinish: (s: NetStep) => void }) {
  const end = useRef(onFinish);
  useEffect(() => { end.current = onFinish; });
  useEffect(() => {
    if (state !== "run") return;
    const t = setTimeout(() => end.current(s), s.seconds * 1000);
    return () => clearTimeout(t);
  }, [state, s]);
  return (
    <div className="tkn-step" data-s={state} style={{ left: at.x, top: at.y, "--c": s.color, "--s": `${s.seconds}s` } as CSSProperties}><u style={state === "run" ? { opacity: 0.28 } : undefined} />
      <b>{s.label}</b><span>{state === "wait" && s.needs.length > 1 ? `${have} of ${s.needs.length} are here` : s.who}</span>
      {s.ask && state === "ready" ? <button type="button" onClick={() => onBegin(s)}>{s.ask}</button> : null}
    </div>
  );
}
