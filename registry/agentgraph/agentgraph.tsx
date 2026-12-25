"use client";

/**
 * AgentGraph: agents and the tools they call, as a network. A pulse runs along the line for every call and comes back with the answer.
 *
 * The idea comes from Agent Graph by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type GraphNode = { id: string; label: string; note?: string; /** Place, 0 to 1. */ x: number; y: number; color: string; /** Tools are drawn as rings, agents as full tiles. */ tool?: boolean };
export type GraphCall = { from: string; to: string; /** Second it is sent. */ at: number; text: string; /** Waits for a person this many seconds before the answer. */ waits?: number };
export type AgentGraphProps = {
  nodes: GraphNode[];
  calls: GraphCall[];
  height?: number;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.agr{box-sizing:border-box;width:100%;color:var(--agr-i);background:var(--agr-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.agr *{box-sizing:border-box}
.agr p,.agr ul,.agr ol{margin:0;padding:0;list-style:none}
:where(.agr) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.agr :focus-visible{outline:3px solid var(--agr-i);outline-offset:2px}
.agr-map{position:relative}.agr-map svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.agr-map path{fill:none;stroke-width:2.5;stroke:color-mix(in srgb,var(--agr-i) 12%,transparent);transition:opacity .3s}.agr-map path[data-hot]{stroke-width:5;stroke-linecap:round}
.agr-map button{position:absolute;width:112px;margin:-29px 0 0 -56px;padding:0;border:0;background:none;display:grid;justify-items:center;gap:7px;line-height:1.15;cursor:pointer;transition:opacity .3s}
.agr-map button i{width:58px;height:58px;border-radius:19px;display:grid;place-items:center;font-style:normal;font-size:23px;font-weight:700;color:#fff;transition:transform .5s cubic-bezier(.3,1.7,.4,1),box-shadow .3s}
.agr-map button[data-tool] i{width:44px;height:44px;margin:7px 0;border-radius:50%;font-size:17px;color:var(--agr-i);background:var(--agr-p)!important;box-shadow:inset 0 0 0 2.5px var(--c)}
.agr-map button[data-busy] i{transform:scale(1.14)}.agr-map button[data-busy]:not([data-tool]) i{box-shadow:0 0 0 7px color-mix(in srgb,var(--c) 22%,transparent)}
.agr-map button[data-busy][data-tool] i{color:#fff;background:var(--c)!important}
.agr-map button b{font-weight:650;background:var(--agr-p);padding:0 5px;border-radius:5px;margin-top:-1px}.agr-map button span{font-size:15px;margin-top:-6px;background:var(--agr-p);padding:0 5px}
@media (max-width:640px){.agr-map button{width:80px;margin:-23px 0 0 -40px}.agr-map button i{width:46px;height:46px;border-radius:15px;font-size:19px}.agr-map button[data-tool] i{width:40px;height:40px;margin:3px 0}}
.agr-say{display:flex;gap:9px;align-items:center;justify-content:center;min-height:48px;text-align:center}.agr-say i{flex:none;width:11px;height:11px;border-radius:50%}
@media (prefers-reduced-motion:reduce){.agr,.agr *{transition:none!important;animation:none!important}}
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

const GO = 0.75;
export function AgentGraph({ nodes, calls, height = 460, label = "Agents and their tools", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: AgentGraphProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [t] = useClock(root, Math.max(...calls.map((c) => c.at + (c.waits ?? 0))) + 3);
  const [on, setOn] = useState<string | null>(null);
  const at = (id: string) => {
    const n = nodes.find((q) => q.id === id)!;
    const side = w < 560 ? 28 : 50;
    return { x: side + n.x * (w - side * 2), y: 42 + n.y * (height - 120) };
  };
  const line = (a: string, b: string) => {
    const [p, q] = [at(a), at(b)];
    const m = (p.y + q.y) / 2;
    return Math.abs(p.y - q.y) < 20 ? `M${p.x} ${p.y}L${q.x} ${q.y}` : `M${p.x} ${p.y}C${p.x} ${m} ${q.x} ${m} ${q.x} ${q.y}`;
  };
  const pairs = [...new Map(calls.map((c) => [[c.from, c.to].sort().join(), c])).values()];
  const color = (id: string) => nodes.find((n) => n.id === id)!.color;
  // Out, a moment of thought (or a wait for a person), and back.
  const back = (c: GraphCall) => c.at + GO + 0.35 + (c.waits ?? 0);
  const live = calls.filter((c) => t > c.at && t < back(c) + GO);
  const busy = new Set(live.flatMap((c) => (t > c.at + GO - 0.1 && t < back(c) + 0.2 ? [c.to] : t >= back(c) + GO - 0.15 || t < c.at + 0.25 ? [c.from] : [])));
  const said = [...calls].reverse().find((c) => t >= c.at) ?? calls[0]!;
  const held = said.waits && t > said.at + GO && t < back(said);
  const name = (id: string) => nodes.find((n) => n.id === id)!.label;
  const near = on ? new Set([on, ...pairs.flatMap((c) => (c.from === on ? [c.to] : c.to === on ? [c.from] : []))]) : null;
  const dash = (p: number) => ({ strokeDasharray: "0.2 2", strokeDashoffset: (0.2 - p * 1.2).toFixed(3) });
  return (
    <section ref={root} aria-label={label} className={`agr${className ? ` ${className}` : ""}`} style={{ "--agr-i": ink, "--agr-p": paper, "--agr-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-agentgraph" precedence="default">{CSS}</style>
      <div className="agr-map" style={{ height }}>
        <svg aria-hidden>
          {pairs.map((c) => <path key={c.from + c.to} d={line(c.from, c.to)} opacity={on && c.from !== on && c.to !== on ? 0.25 : 1} />)}
          {live.map((c) => {
            const out = (t - c.at) / GO;
            const home = (t - back(c)) / GO;
            return out < 1 ? <path key={c.at} data-hot="" d={line(c.from, c.to)} pathLength={1} style={{ stroke: color(c.from), ...dash(out) }} /> : home > 0 ? <path key={c.at} data-hot="" d={line(c.to, c.from)} pathLength={1} style={{ stroke: color(c.to), ...dash(home) }} /> : null;
          })}
        </svg>
        {nodes.map((n) => <button key={n.id} type="button" aria-pressed={on === n.id} data-tool={n.tool ? "" : undefined} data-busy={busy.has(n.id) ? "" : undefined} onClick={() => setOn(on === n.id ? null : n.id)} style={{ left: at(n.id).x, top: at(n.id).y, opacity: near && !near.has(n.id) ? 0.3 : 1, "--c": n.color } as CSSProperties}><i style={{ background: n.color }}>{n.label[0]}</i><b>{n.label}</b>{n.note && w > 560 ? <span>{n.note}</span> : null}</button>)}
      </div>
      <p className="agr-say">{on ? <><i style={{ background: color(on) }} /><span><b>{name(on)}</b>, {calls.filter((c) => (c.from === on || c.to === on) && t >= c.at).length} calls so far</span></> : <><i style={{ background: color(said.from) }} /><span><b>{name(said.from)}</b> to {name(said.to)}: {held ? "waiting for an answer" : said.text}</span></>}</p>
    </section>
  );
}
