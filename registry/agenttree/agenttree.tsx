"use client";

/**
 * AgentTree: who started whom, live. Every card has its state, cost and time, and the cost of a branch adds up on the way to the top.
 *
 * The idea comes from Agent Tree by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type TreeAgent = { id: string; name: string; role?: string; task: string; color: string; /** What it costs by itself. */ cost: number; /** Seconds. */ start: number; end: number; children?: TreeAgent[] };
export type AgentTreeProps = {
  root: TreeAgent;
  /** Seconds to show for each real second. */
  speed?: number;
  money?: (n: number) => string;
  words?: { waiting: string; working: string; done: string };
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.atr{box-sizing:border-box;width:100%;color:var(--atr-i);background:var(--atr-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.atr *{box-sizing:border-box}
.atr p,.atr ul,.atr ol{margin:0;padding:0;list-style:none}
:where(.atr) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.atr :focus-visible{outline:3px solid var(--atr-i);outline-offset:2px}
.atr-top{display:flex;justify-content:center}.atr-top>div{width:min(100%,310px)}
.atr-wire{display:block;width:100%;height:44px;overflow:visible}.atr-wire path{fill:none;stroke-width:2.5;stroke:color-mix(in srgb,var(--atr-i) 12%,transparent)}.atr-wire path+path{transition:stroke-dashoffset .6s cubic-bezier(.4,0,.1,1)}
.atr-row{display:grid;gap:18px;align-items:start}
.atr-card{position:relative;overflow:hidden;padding:15px 16px 17px;border-radius:18px;background:color-mix(in srgb,var(--atr-i) 6%,var(--atr-p));transition:opacity .4s}
.atr-card[data-s=waiting]{opacity:.5}
.atr-card header{display:flex;align-items:center;gap:10px;line-height:1.15}
.atr-card header>i{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-style:normal;font-weight:700;color:#fff}
.atr-card header b{font-weight:650;display:block}.atr-card header span{font-size:15px}
.atr-card header em{margin-left:auto;font-style:normal;font-size:15px;font-weight:600;align-self:flex-start}
.atr-card p{margin:11px 0;line-height:1.3}
.atr-card footer{display:flex;align-items:center;gap:8px;font-variant-numeric:tabular-nums}.atr-card footer b{font-weight:650}
.atr-card footer button{margin:-10px -8px -10px auto;height:44px;padding:0 10px;border:0;background:none;font-size:15px;font-weight:600;cursor:pointer}
.atr-card>u{position:absolute;left:0;bottom:0;height:5px;width:100%;transform-origin:0 0}
.atr ul{padding-left:17px;margin-left:17px}
.atr li{position:relative;padding-top:12px;animation:atr-in .35s both}@keyframes atr-in{from{opacity:0;transform:translateY(-8px)}}
.atr li::before{content:"";position:absolute;left:-17px;top:0;width:17px;height:46px;border:solid color-mix(in srgb,var(--atr-i) 12%,transparent);border-width:0 0 2.5px 2.5px;border-bottom-left-radius:14px}
.atr li:not(:last-child)::after{content:"";position:absolute;left:-17px;top:30px;bottom:0;border-left:2.5px solid color-mix(in srgb,var(--atr-i) 12%,transparent)}
@media (prefers-reduced-motion:reduce){.atr,.atr *{transition:none!important;animation:none!important}}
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

const part = (a: TreeAgent, t: number) => Math.min(1, Math.max(0, (t - a.start) / (a.end - a.start)));
const ends = (a: TreeAgent): number => Math.max(a.end, ...(a.children ?? []).map(ends));
const spent = (a: TreeAgent, t: number): number => a.cost * part(a, t) + (a.children ?? []).reduce((s, c) => s + spent(c, t), 0);
const below = (a: TreeAgent): number => (a.children ?? []).reduce((s, c) => s + 1 + below(c), 0);

type Shared = { t: number; shut: string[]; toggle: (id: string) => void; money: (n: number) => string; words: { waiting: string; working: string; done: string } };
function Card({ a, t, shut, toggle, money, words }: Shared & { a: TreeAgent }) {
  const p = part(a, t);
  const s = p >= 1 ? "done" : p > 0 ? "working" : "waiting";
  const n = below(a);
  return (
    <div className="atr-card" data-s={s}>
      <header><i style={{ background: a.color }}>{a.name[0]}</i><div><b>{a.name}</b>{a.role ? <span>{a.role}</span> : null}</div><em>{words[s]}</em></header>
      <p>{a.task}</p>
      <footer><b>{money(spent(a, t))}</b><span>{Math.round(p * (a.end - a.start))} s</span>{n ? <button type="button" aria-expanded={!shut.includes(a.id)} aria-label={`${shut.includes(a.id) ? "Show" : "Hide"} the ${n} below ${a.name}`} onClick={() => toggle(a.id)}>{shut.includes(a.id) ? `Show ${n}` : "Hide"}</button> : null}</footer>
      <u style={{ background: a.color, transform: `scaleX(${p.toFixed(3)})`, opacity: s === "working" ? 1 : 0.35 }} />
    </div>
  );
}
function Branch({ a, ...rest }: Shared & { a: TreeAgent }) {
  return <><Card a={a} {...rest} />{a.children && !rest.shut.includes(a.id) ? <ul>{a.children.map((c) => <li key={c.id}><Branch a={c} {...rest} /></li>)}</ul> : null}</>;
}
export function AgentTree({ root: top, speed = 1, money = (n) => `$${n.toFixed(2)}`, words = { waiting: "Waiting", working: "Working", done: "Done" }, label = "Who works for whom", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: AgentTreeProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [t] = useClock(root, ends(top), speed);
  const [shut, setShut] = useState<string[]>([]);
  const toggle = (id: string) => setShut((s) => (s.includes(id) ? s.filter((q) => q !== id) : [...s, id]));
  const kids = top.children ?? [];
  const wide = kids.length > 1 && w >= kids.length * 215;
  const shared = { t, shut, toggle, money, words };
  const col = (w - 18 * (kids.length - 1)) / kids.length;
  const d = (i: number) => {
    const [c, x] = [w / 2, i * (col + 18) + col / 2];
    const s = Math.sign(x - c);
    return Math.abs(x - c) < 12 ? `M${c} 0V44` : `M${c} 0V10Q${c} 22 ${c + s * 12} 22H${x - s * 12}Q${x} 22 ${x} 34V44`;
  };
  return (
    <section ref={root} aria-label={label} className={`atr${className ? ` ${className}` : ""}`} style={{ "--atr-i": ink, "--atr-p": paper, "--atr-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-agenttree" precedence="default">{CSS}</style>
      {wide ? (
        <>
          <div className="atr-top"><div><Card a={top} {...shared} /></div></div>
          {shut.includes(top.id) ? null : <><svg className="atr-wire" aria-hidden>{kids.map((k, i) => <path key={k.id} d={d(i)} />)}{kids.map((k, i) => <path key={k.id + "c"} d={d(i)} pathLength={1} strokeDasharray="1 1" style={{ stroke: k.color, strokeDashoffset: t >= k.start ? 0 : 1 }} />)}</svg>
          <div className="atr-row" style={{ gridTemplateColumns: `repeat(${kids.length},minmax(0,1fr))` }}>{kids.map((k) => <div key={k.id}><Branch a={k} {...shared} /></div>)}</div></>}
        </>
      ) : <Branch a={top} {...shared} />}
    </section>
  );
}
