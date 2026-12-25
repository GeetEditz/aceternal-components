"use client";

/**
 * TraceWaterfall: where the time and money of a run went. Every step is a bar on one time axis, and steps with more inside can be folded.
 *
 * The idea comes from Trace Waterfall by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type Span = { id: string; label: string; /** Id of the step it belongs to. */ parent?: string; start: number; end: number; cost?: number; color?: string };
export type TraceWaterfallProps = {
  spans: Span[];
  speed?: number;
  money?: (n: number) => string;
  words?: { time: string; cost: string; steps: string; slowest: string };
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.twf{box-sizing:border-box;width:100%;color:var(--twf-i);background:var(--twf-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.twf *{box-sizing:border-box}
.twf p,.twf ul,.twf ol{margin:0;padding:0;list-style:none}
:where(.twf) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.twf :focus-visible{outline:3px solid var(--twf-i);outline-offset:2px}
.twf-top{display:flex;flex-wrap:wrap;gap:12px 34px;margin-bottom:20px}.twf-top div{display:grid}.twf-top b{font-size:28px;font-weight:650;letter-spacing:-.04em;line-height:1.1;font-variant-numeric:tabular-nums}.twf-top span{font-size:15px}
.twf-row{display:grid;grid-template-columns:minmax(150px,34%) 1fr;align-items:center;border-top:1px solid color-mix(in srgb,var(--twf-i) 12%,transparent);overflow:hidden;transition:height .45s cubic-bezier(.3,1.1,.3,1),opacity .3s;height:46px}
.twf-row[data-off]{height:0;opacity:0;visibility:hidden;border:0}
.twf-row>button,.twf-row>span{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;height:46px;white-space:nowrap;overflow:hidden;min-width:0}
.twf-row>button{cursor:pointer;font-weight:650}.twf-row>button:focus-visible{outline:3px solid var(--twf-i);outline-offset:-3px;border-radius:9px}
.twf-row em{font-style:normal;overflow:hidden;text-overflow:ellipsis}
.twf-row svg{flex:none;transition:transform .35s cubic-bezier(.3,1.5,.4,1)}
.twf-bar{position:relative;height:100%}.twf-bar i{position:absolute;top:11px;height:24px;border-radius:8px;min-width:4px}
.twf-bar b{position:absolute;top:12px;font-size:15px;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums;padding:0 8px}
@media (max-width:640px){.twf-row{grid-template-columns:42% 1fr}.twf-row em{font-size:15px}}
@media (prefers-reduced-motion:reduce){.twf,.twf *{transition:none!important;animation:none!important}}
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

export function TraceWaterfall({ spans, speed = 1, money = (n) => `$${n.toFixed(3)}`, words = { time: "time", cost: "cost", steps: "steps", slowest: "slowest step" }, label = "Every step of the run", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: TraceWaterfallProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const end = Math.max(...spans.map((s) => s.end));
  const [t] = useClock(root, end, speed);
  const [shut, setShut] = useState<string[]>([]);
  const up = (s: Span) => spans.find((q) => q.id === s.parent);
  const line = (s: Span): Span[] => {
    const p = up(s);
    return p ? [p, ...line(p)] : [];
  };
  const tone = (s: Span) => s.color ?? line(s).find((p) => p.color)?.color ?? accent;
  const holds = (s: Span) => spans.some((q) => q.parent === s.id);
  const leaves = spans.filter((s) => !holds(s));
  const slow = leaves.reduce((a, b) => (b.end - b.start > a.end - a.start ? b : a));
  const paid = spans.reduce((a, s) => a + (s.cost ?? 0) * Math.min(1, Math.max(0, (t - s.start) / (s.end - s.start))), 0);
  return (
    <section ref={root} aria-label={label} className={`twf${className ? ` ${className}` : ""}`} style={{ "--twf-i": ink, "--twf-p": paper, "--twf-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-tracewaterfall" precedence="default">{CSS}</style>
      <div className="twf-top"><div><b>{t.toFixed(1)} s</b><span>{words.time}</span></div><div><b>{money(paid)}</b><span>{words.cost}</span></div><div><b>{leaves.filter((s) => s.start < t).length}</b><span>{words.steps}</span></div>{t >= slow.end ? <div><b style={{ color: tone(slow) }}>{(slow.end - slow.start).toFixed(1)} s</b><span>{words.slowest}</span></div> : null}</div>
      {spans.map((s) => {
        const more = holds(s);
        const off = line(s).some((p) => shut.includes(p.id));
        const now = Math.max(0, Math.min(t, s.end) - s.start);
        const left = (s.start / end) * 100;
        const wide = (now / end) * 100;
        const pad = line(s).length * (w < 640 ? 9 : 20);
        const past = left + wide > (w < 640 ? 55 : 82);
        return (
          <div key={s.id} className="twf-row" data-off={off ? "" : undefined}>
            {more ? <button type="button" aria-expanded={!shut.includes(s.id)} style={{ paddingLeft: pad }} onClick={() => setShut((q) => (q.includes(s.id) ? q.filter((x) => x !== s.id) : [...q, s.id]))}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden style={{ transform: shut.includes(s.id) ? "rotate(-90deg)" : undefined }}><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg><em>{s.label}</em></button> : <span style={{ paddingLeft: pad + (w < 640 ? 0 : 20) }}><em>{s.label}</em></span>}
            <div className="twf-bar">{now > 0 ? <><i style={{ left: `${left}%`, width: `${wide}%`, background: more ? `color-mix(in srgb, ${tone(s)} 22%, ${paper})` : tone(s) }} /><b style={past ? { right: `${100 - left}%` } : { left: `${left + wide}%` }}>{now.toFixed(1)} s{s.cost && w > 760 ? `, ${money(s.cost)}` : ""}</b></> : null}</div>
          </div>
        );
      })}
    </section>
  );
}
