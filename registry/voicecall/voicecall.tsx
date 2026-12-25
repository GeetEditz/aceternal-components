"use client";

/**
 * VoiceCall: a live talk between a person and an assistant. Both voices are waves, the words come as they are said, and the silence between them is measured.
 *
 * The idea comes from Voice Session by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type VoiceTurn = { /** 0 is the person, 1 the assistant. */ who: 0 | 1; text: string; start: number; end: number };
export type VoiceCallProps = {
  people: [{ name: string; color: string }, { name: string; color: string }];
  turns: VoiceTurn[];
  /** What the silence before an answer was made of, in milliseconds. */
  gap?: { label: string; ms: number; color: string }[];
  cutText?: string;
  gapText?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.vcl{box-sizing:border-box;width:100%;color:var(--vcl-i);background:var(--vcl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.vcl *{box-sizing:border-box}
.vcl p,.vcl ul,.vcl ol{margin:0;padding:0;list-style:none}
:where(.vcl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.vcl :focus-visible{outline:3px solid var(--vcl-i);outline-offset:2px}
.vcl-words{display:grid;align-content:end;gap:8px;height:150px;overflow:hidden}
.vcl-words p{font-size:clamp(19px,3vw,24px);font-weight:600;letter-spacing:-.025em;line-height:1.2;animation:vcl-in .4s cubic-bezier(.3,1.3,.4,1) both}@keyframes vcl-in{from{opacity:0;transform:translateY(16px)}}
.vcl-words p b{display:block;font-size:15px;letter-spacing:-.01em;font-weight:650;margin-bottom:2px}.vcl-words p span{opacity:.28}.vcl-words p s{opacity:.45}
.vcl svg{display:block;width:100%;margin:22px 0 10px;overflow:hidden}.vcl svg text{font-size:15px;font-weight:650;fill:var(--vcl-i);font-variant-numeric:tabular-nums}
@media (max-width:560px){.vcl-words{height:212px}}
.vcl-low{display:flex;flex-wrap:wrap;gap:16px 26px;align-items:center}
.vcl-gap{flex:1 1 280px}.vcl-gap>div{display:flex;gap:3px;height:16px;margin-bottom:10px}.vcl-gap>div i{border-radius:5px;transform-origin:0 0;animation:vcl-grow .5s cubic-bezier(.3,1.2,.4,1) both}@keyframes vcl-grow{from{transform:scaleX(0)}}
.vcl-gap ul{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:15px}.vcl-gap li{display:flex;align-items:center;gap:7px;font-variant-numeric:tabular-nums}.vcl-gap li i{width:11px;height:11px;border-radius:4px}
.vcl-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--vcl-i) 8%,transparent)}
.vcl-btn{background:var(--vcl-i);color:var(--vcl-p)}.vcl-btn:disabled{opacity:.35;cursor:default}
@media (prefers-reduced-motion:reduce){.vcl,.vcl *{transition:none!important;animation:none!important}}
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

const PPS = 82;
const EVERY = 0.075;
/** How loud somebody is at a moment: words, with small rests between them. */
const loud = (s: number, who: number) => {
  const word = Math.sin(s * 5.1 + who * 2) * 0.5 + Math.sin(s * 11.7 + who) * 0.32 + 0.42;
  return Math.max(0.09, Math.min(1, word)) * (0.62 + 0.38 * Math.abs(Math.sin(s * 47.3 + who * 5)));
};
export function VoiceCall({ people, turns, gap = [], cutText = "Cut in", gapText = "from the last word to the first", label = "Voice call", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: VoiceCallProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [t] = useClock(root, turns[turns.length - 1]!.end + 0.4);
  const [cuts, setCuts] = useState<Record<number, number>>({});
  const stop = (i: number) => Math.min(turns[i]!.end, cuts[i] ?? Infinity);
  const nowX = w - 18;
  const wave = (who: 0 | 1) => {
    let d = "";
    turns.forEach((q, i) => {
      if (q.who !== who) return;
      for (let s = Math.ceil(q.start / EVERY) * EVERY; s < Math.min(t, stop(i)); s += EVERY) {
        const x = nowX - (t - s) * PPS;
        if (x < -4) continue;
        const h = loud(s, who) * 27 * Math.min(1, (t - s) * 9);
        d += `M${x.toFixed(1)} ${(36 + who * 74 - h).toFixed(1)}v${(h * 2).toFixed(1)}`;
      }
    });
    return d;
  };
  const gaps = turns.flatMap((q, i) => (q.who === 1 && i && t > q.start ? [{ a: turns[i - 1]!.end, b: q.start }] : []));
  const heard = turns.map((q, i) => ({ q, i })).filter(({ q }) => t >= q.start).slice(-2);
  const live = turns.findIndex((q, i) => q.who === 1 && t > q.start && t < stop(i));
  const last = gaps[gaps.length - 1];
  const total = gap.reduce((a, g) => a + g.ms, 0);
  return (
    <section ref={root} aria-label={label} className={`vcl${className ? ` ${className}` : ""}`} style={{ "--vcl-i": ink, "--vcl-p": paper, "--vcl-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-voicecall" precedence="default">{CSS}</style>
      <div className="vcl-words">{heard.map(({ q, i }) => {
        const words = q.text.split(" ");
        const n = Math.ceil(Math.min(1, (Math.min(t, stop(i)) - q.start) / (q.end - q.start)) * words.length);
        const rest = words.slice(n).join(" ");
        return <p key={i}><b style={{ color: people[q.who].color }}>{people[q.who].name}</b>{words.slice(0, n).join(" ")} {cuts[i] ? <s>{rest}</s> : <span>{rest}</span>}</p>;
      })}</div>
      <svg height="152" aria-hidden>
        {([0, 1] as const).map((k) => <g key={k}><path d={`M0 ${36 + k * 74}H${w}`} stroke={ink} strokeWidth="2" strokeDasharray="0 8" strokeLinecap="round" opacity=".28" /><path d={wave(k)} stroke={people[k].color} strokeWidth="4" strokeLinecap="round" /></g>)}
        {gaps.map((g) => {
          const [a, b] = [nowX - (t - g.a) * PPS, nowX - (t - g.b) * PPS];
          return b < -60 ? null : <g key={g.a}><rect x={a} y="4" width={b - a} height="138" rx="9" fill={ink} opacity=".08" /><text x={(a + b) / 2} y="78" textAnchor="middle">{Math.round((g.b - g.a) * 1000)} ms</text></g>;
        })}
        <path d={`M${nowX + 7} 4V142`} stroke={ink} strokeWidth="3" strokeLinecap="round" />
      </svg>
      <div className="vcl-low">
        <div className="vcl-gap" style={{ visibility: last ? undefined : "hidden" }}><div key={last?.a}>{gap.map((g, i) => <i key={g.label} style={{ flexGrow: g.ms / (total || 1), background: g.color, animationDelay: `${i * 80}ms` }} />)}</div><ul>{gap.map((g) => <li key={g.label}><i style={{ background: g.color }} />{g.label} {g.ms} ms</li>)}</ul><span style={{ position: "absolute", clipPath: "inset(50%)" }}>{gapText}</span></div>
        <button type="button" className="vcl-btn" disabled={live < 0} onClick={() => setCuts((c) => ({ ...c, [live]: t }))}>{cutText}</button>
      </div>
    </section>
  );
}
