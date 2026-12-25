"use client";

/**
 * Belief: a mind being made up, source by source. Every source pulls the line towards yes or no, and it tells you why.
 *
 * The idea comes from Belief Trail by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type Source = { id: string; title: string; why: string; /** How far it pulls: -1 is a clear no, 1 a clear yes. */ pull: number };
export type BeliefProps = {
  question: string;
  sources: Source[];
  ends?: [string, string];
  seconds?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.bel{box-sizing:border-box;width:100%;color:var(--bel-i);background:var(--bel-p);font-size:16px;letter-spacing:-.01em}
.bel button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.bel :focus-visible{outline:3px solid var(--bel-i);outline-offset:2px}
.bel h3{margin:0 0 22px;font-size:clamp(22px,3.4vw,30px);line-height:1.1;letter-spacing:-.035em;font-weight:650;text-wrap:balance}
.bel-ends{display:flex;justify-content:space-between;font-weight:650;margin-bottom:6px}
.bel-ends span{transition:opacity .4s}
.bel ol{position:relative;margin:0;padding:0;list-style:none}
.bel ol::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:2px;translate:-50%;background:color-mix(in srgb,var(--bel-i) 13%,transparent)}
.bel svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.bel path{fill:none;stroke:var(--bel-a);stroke-width:6;stroke-linecap:round;stroke-linejoin:round;transition:stroke-dashoffset .9s cubic-bezier(.4,0,.2,1)}
.bel li{position:relative;height:92px}
.bel li>i{position:absolute;left:var(--x);bottom:0;width:18px;height:18px;border-radius:50%;translate:-50% 50%;background:var(--bel-p);box-shadow:inset 0 0 0 5px var(--bel-a);scale:0;transition:scale .5s .55s cubic-bezier(.3,1.8,.5,1);z-index:1}
.bel li[data-on]>i{scale:1}
.bel li div{position:absolute;bottom:0;translate:0 50%;width:calc(50% - 40px);opacity:0;transition:opacity .4s .5s;line-height:1.3}
.bel li[data-on] div{opacity:1}
.bel li b{display:block;font-weight:650}.bel li div span{font-size:15px}
.bel-end{margin:62px 0 0;font-size:18px;font-weight:600;min-height:26px}
@media (prefers-reduced-motion:reduce){.bel,.bel *{transition:none!important;animation:none!important}}
`;

/** Counts steps while the thing is on screen. With reduced motion it is at the end at once. */
function usePlay(ref: RefObject<HTMLElement | null>, steps: number, seconds: number) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step >= steps) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t: ReturnType<typeof setTimeout>;
    const eye = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (e!.isIntersecting) t = setTimeout(() => setStep((s) => (calm ? steps : s + 1)), calm ? 0 : seconds * 1000);
    });
    eye.observe(ref.current!);
    return () => {
      eye.disconnect();
      clearTimeout(t);
    };
  }, [ref, step, steps, seconds]);
  return Math.min(step, steps);
}

export function Belief({ question, sources, ends = ["No", "Yes"], seconds = 1.5, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: BeliefProps) {
  const root = useRef<HTMLElement>(null);
  const step = usePlay(root, sources.length, seconds);
  const spots = sources.reduce<number[]>((a, s) => [...a, Math.max(-1, Math.min(1, (a.at(-1) ?? 0) + s.pull * (1 - Math.abs(a.at(-1) ?? 0) * 0.35)))], []);
  const now = step ? spots[step - 1]! : 0;
  const X = (v: number) => 50 + v * 42;
  const n = sources.length;
  const d = spots.reduce((p, v, i) => {
    const [x0, y0] = [X(i ? spots[i - 1]! : 0), (i / n) * 100];
    const [x1, y1] = [X(v), ((i + 1) / n) * 100];
    const m = (y0 + y1) / 2;
    return `${p}C${x0} ${m} ${x1} ${m} ${x1} ${y1}`;
  }, "M50 0");
  return (
    <section ref={root} aria-label={question} className={`bel${className ? ` ${className}` : ""}`} style={{ "--bel-i": ink, "--bel-p": paper, "--bel-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-belief" precedence="default">{CSS}</style>
      <h3>{question}</h3>
      <div className="bel-ends" aria-hidden="true"><span style={{ opacity: 0.5 - Math.min(0, now) * 0.5 }}>{ends[0]}</span><span style={{ opacity: 0.5 + Math.max(0, now) * 0.5 }}>{ends[1]}</span></div>
      <ol>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={{ clipPath: `inset(-10px -10px ${100 - (step / n) * 100}% -10px)`, transition: "clip-path .9s cubic-bezier(.4,0,.2,1)" }}><path d={d} vectorEffect="non-scaling-stroke" /></svg>
        {sources.map((s, i) => {
          const right = spots[i]! < 0;
          return <li key={s.id} data-on={i < step || undefined} style={{ "--x": `${X(spots[i]!)}%` } as CSSProperties}><i /><div style={right ? { left: "calc(50% + 26px)" } : { right: "calc(50% + 26px)", textAlign: "right" }}><b>{s.title}</b><span>{s.why}</span></div></li>;
        })}
      </ol>
      <p className="bel-end" aria-live="polite">{step === n ? `${now > 0 ? ends[1] : ends[0]}, ${Math.round(50 + Math.abs(now) * 50)}% sure` : ""}</p>
    </section>
  );
}
