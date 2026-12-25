"use client";

/**
 * Sequence: one run as a sequence of messages. Everyone has a line, calls go out, answers come back, and boxes hold what happens at the same time or again.
 *
 * The idea comes from Agent Sequence by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type Actor = { id: string; name: string; color: string };
export type Message = { from: string; to: string; text: string; /** An answer, drawn with a dashed line. */ reply?: boolean };
export type SequenceProps = {
  actors: Actor[];
  messages: Message[];
  /** Boxes around messages, by the index of the first and the last. */
  boxes?: { label: string; first: number; last: number }[];
  /** Messages for each second. */
  pace?: number;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.sqn{box-sizing:border-box;width:100%;color:var(--sqn-i);background:var(--sqn-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.sqn *{box-sizing:border-box}
.sqn p,.sqn ul,.sqn ol{margin:0;padding:0;list-style:none}
:where(.sqn) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.sqn :focus-visible{outline:3px solid var(--sqn-i);outline-offset:2px}
.sqn-who{position:relative;height:44px}.sqn-who b{position:absolute;top:0;transform:translateX(-50%);display:flex;align-items:center;height:36px;padding:0 14px;border-radius:12px;font-weight:650;color:#fff;white-space:nowrap}
.sqn svg{display:block;width:100%;overflow:visible}
.sqn text{font-size:15px;font-weight:600;fill:var(--sqn-i);paint-order:stroke;stroke:var(--sqn-p);stroke-width:5px;stroke-linejoin:round;transition:opacity .3s}
.sqn-box rect{fill:color-mix(in srgb,var(--sqn-i) 6%,var(--sqn-p))}.sqn-box text{font-size:15px;stroke:none;font-weight:650}
@media (max-width:560px){.sqn-who b{padding:0 9px;font-size:15px}}
@media (prefers-reduced-motion:reduce){.sqn,.sqn *{transition:none!important;animation:none!important}}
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

const STEP = 54;
export function Sequence({ actors, messages, boxes = [], pace = 1.3, label = "What was said to whom", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: SequenceProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [t] = useClock(root, messages.length, pace);
  const edge = Math.min(60, w / actors.length / 2);
  const x = (id: string) => edge + (actors.findIndex((a) => a.id === id) / (actors.length - 1)) * (w - edge * 2);
  const y = (i: number) => 44 + i * STEP;
  const tone = (id: string) => actors.find((a) => a.id === id)!.color;
  // Someone is at work from being asked until answering.
  const work = messages.flatMap((m, i) => {
    if (m.reply || m.from === m.to) return [];
    const j = messages.findIndex((r, k) => k > i && r.reply && r.from === m.to && r.to === m.from);
    return j < 0 ? [] : [{ id: m.to, i, j }];
  });
  const h = y(messages.length - 1) + 30;
  const full = messages.map((m) => `${actors.find((a) => a.id === m.from)!.name} to ${actors.find((a) => a.id === m.to)!.name}: ${m.text}`).join(". ");
  return (
    <section ref={root} role="img" aria-label={`${label}. ${full}`} className={`sqn${className ? ` ${className}` : ""}`} style={{ "--sqn-i": ink, "--sqn-p": paper, "--sqn-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-sequence" precedence="default">{CSS}</style>
      <div className="sqn-who">{actors.map((a) => <b key={a.id} style={{ left: x(a.id), background: a.color }}>{a.name}</b>)}</div>
      <svg height={h}>
        {boxes.map((b) => <g key={b.label} className="sqn-box" opacity={Math.min(1, Math.max(0, (t - b.first) * 3))}><rect x="0" y={y(b.first) - 36} width={w} height={y(b.last) - y(b.first) + 54} rx="16" /><text x={w - 13} y={y(b.first) - 13} textAnchor="end">{b.label}</text></g>)}
        {actors.map((a) => <line key={a.id} x1={x(a.id)} x2={x(a.id)} y1="-6" y2={h} stroke={a.color} strokeWidth="2.5" opacity=".3" />)}
        {work.map((q) => (t > q.i + 0.6 ? <rect key={q.i} x={x(q.id) - 6} y={y(q.i)} width="12" height={Math.max(0, (Math.min(t - 0.6, q.j) - q.i) * STEP)} rx="6" fill={tone(q.id)} /> : null))}
        {messages.map((m, i) => {
          const p = Math.min(1, Math.max(0, (t - i) / 0.7));
          if (!p) return null;
          const k = 1 - (1 - p) ** 3;
          const [a, b] = [x(m.from), x(m.to)];
          const c = tone(m.from);
          const g = a > w * 0.6 ? -1 : 1;
          if (a === b) return <g key={i}><path d={`M${a + 6 * g} ${y(i) - 14}h${24 * g}q${12 * g} 0 ${12 * g} 12v4q0 12 ${-12 * g} 12h${-20 * g}`} fill="none" stroke={c} strokeWidth="2.5" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} /><text x={a + 54 * g} y={y(i) + 5} textAnchor={g < 0 ? "end" : "start"} opacity={k}>{m.text}</text></g>;
          const s = Math.sign(b - a);
          const end = a + s * 7 + (b - a - s * 15) * k;
          // The words sit at whichever side has room for them.
          const left = Math.min(a, b) + 14;
          const atLeft = left < w * 0.42;
          return (
            <g key={i}>
              <path d={`M${a + s * 7} ${y(i)}H${end}`} stroke={c} strokeWidth="2.5" strokeDasharray={m.reply ? "2 7" : undefined} strokeLinecap="round" />
              <path d={`M${end - s * 7} ${y(i) - 6}L${end} ${y(i)}L${end - s * 7} ${y(i) + 6}`} fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <text x={atLeft ? left : Math.max(a, b) - 14} y={y(i) - 11} textAnchor={atLeft ? "start" : "end"} opacity={k}>{m.text}</text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
