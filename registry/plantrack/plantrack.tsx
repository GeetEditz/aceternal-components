"use client";

/**
 * PlanTrack: a plan and what really happens. Every step grows over its own outline, being late shows at once, and the finish moves along.
 *
 * The idea comes from Plan vs Actual by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type PlanStep = { id: string; label: string; /** Seconds it was meant to take, and really takes. */ plan: number; real: number; /** What must be done before. */ after?: string[] };
export type PlanTrackProps = {
  steps: PlanStep[];
  speed?: number;
  format?: (seconds: number) => string;
  words?: { finish: string; late: string; early: string; onTime: string };
  late?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.plt{box-sizing:border-box;width:100%;color:var(--plt-i);background:var(--plt-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.plt *{box-sizing:border-box}
.plt p,.plt ul,.plt ol{margin:0;padding:0;list-style:none}
:where(.plt) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.plt :focus-visible{outline:3px solid var(--plt-i);outline-offset:2px}
.plt-top{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;margin-bottom:22px;line-height:1.2}.plt-top b{display:block;font-size:clamp(38px,7vw,58px);font-weight:650;letter-spacing:-.055em;line-height:1;font-variant-numeric:tabular-nums}
.plt-top>span{padding:7px 14px;border-radius:17px;font-weight:650;color:#fff;white-space:nowrap;transition:background .3s}
.plt-map{position:relative;padding-top:4px}
.plt-row{position:relative;height:58px;border-top:1px solid color-mix(in srgb,var(--plt-i) 12%,transparent)}.plt-row>b{position:absolute;left:0;top:19px;font-weight:600;white-space:nowrap}
.plt-lane{position:absolute;top:0;bottom:0;right:0;left:var(--l)}
.plt-lane>i{position:absolute;top:13px;height:32px;border-radius:10px;overflow:hidden}.plt-lane>i[data-plan]{border:2px dashed color-mix(in srgb,var(--plt-i) 38%,transparent);background:none}
.plt-lane>em{position:absolute;top:18px;font-style:normal;font-weight:650;white-space:nowrap;padding-left:9px;font-variant-numeric:tabular-nums}
.plt-now,.plt-end{position:absolute;top:-6px;bottom:0;width:3px;margin-left:-1.5px;border-radius:2px;background:var(--plt-i)}.plt-end{background:none;border-left:3px dotted var(--plt-i);transition:left .4s cubic-bezier(.3,1.2,.4,1)}
@media (max-width:640px){.plt-row{height:74px}.plt-row>b{top:6px}.plt-lane{left:0}.plt-lane>i{top:32px}.plt-lane>em{top:37px}}
@media (prefers-reduced-motion:reduce){.plt,.plt *{transition:none!important;animation:none!important}}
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

export function PlanTrack({ steps, speed = 1, format = (s) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`, words = { finish: "expected finish", late: "late", early: "early", onTime: "On time" }, late = "#e0370f", label = "Plan and reality", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: PlanTrackProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  /** Places every step after the ones it waits for. */
  const lay = (long: (s: PlanStep, start: number) => number) => {
    const out = new Map<string, { start: number; end: number }>();
    steps.forEach((s) => {
      const start = Math.max(0, ...(s.after ?? []).map((a) => out.get(a)!.end));
      out.set(s.id, { start, end: start + long(s, start) });
    });
    return out;
  };
  const last = (m: Map<string, { end: number }>) => Math.max(...[...m.values()].map((q) => q.end));
  const plan = lay((s) => s.plan);
  const real = lay((s) => s.real);
  const [t] = useClock(root, last(real), speed);
  // What can be known now: finished steps as they were, the rest as planned.
  const seen = lay((s, start) => (t >= start + s.real ? s.real : Math.max(s.plan, t - start)));
  const finish = last(seen);
  const off = Math.round(finish - last(plan));
  const l = w > 640 ? 168 : 0;
  const all = Math.max(last(real), last(plan)) * (w > 640 ? 1.09 : 1.2);
  const pct = (s: number) => `${(s / all) * 100}%`;
  return (
    <section ref={root} aria-label={label} className={`plt${className ? ` ${className}` : ""}`} style={{ "--plt-i": ink, "--plt-p": paper, "--plt-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-plantrack" precedence="default">{CSS}</style>
      <div className="plt-top"><p><b>{format(finish)}</b>{words.finish}</p><span style={{ background: off > 0 ? late : "#0b7a50" }}>{off ? `${format(Math.abs(off))} ${off > 0 ? words.late : words.early}` : words.onTime}</span></div>
      <div className="plt-map" style={{ "--l": `${l}px` } as CSSProperties}>
        {steps.map((s) => {
          const [p, r] = [plan.get(s.id)!, seen.get(s.id)!];
          const now = Math.max(0, Math.min(t - r.start, s.real));
          const done = t >= real.get(s.id)!.end;
          const over = now - s.plan;
          return (
            <div key={s.id} className="plt-row"><b style={{ opacity: now > 0 ? 1 : 0.6 }}>{s.label}</b>
              <div className="plt-lane"><i data-plan="" style={{ left: pct(p.start), width: pct(s.plan) }} />
                {now > 0 ? <><i style={{ left: pct(r.start), width: pct(now), background: done ? accent : `color-mix(in srgb, ${accent} 80%, ${paper})` }}>{over > 0 ? <i style={{ position: "absolute", inset: 0, left: `${(s.plan / now) * 100}%`, background: late }} /> : null}</i>
                <em style={{ left: pct(Math.max(r.start + now, p.start + s.plan)) }}>{done && Math.round(now - s.plan) ? `${now > s.plan ? "+" : "−"}${Math.abs(Math.round(now - s.plan))} s` : ""}</em></> : null}
              </div>
            </div>
          );
        })}
        <div className="plt-lane" aria-hidden><span className="plt-end" style={{ left: pct(finish) }} /><span className="plt-now" style={{ left: pct(t) }} /></div>
      </div>
    </section>
  );
}
