"use client";

/**
 * Spiral: work that is checked and done again until it is good enough. Every round is a turn of a spiral that winds in to the goal.
 *
 * The idea comes from Self-Review Loop by affectUI. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";

export type Round = { id: string; title: string; note: string; /** From 0 to 100. */ score: number };
export type SpiralProps = {
  rounds: Round[];
  /** Score that is good enough. */
  goal?: number;
  seconds?: number;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.spi{box-sizing:border-box;width:100%;color:var(--spi-i);background:var(--spi-p);font-size:16px;letter-spacing:-.01em}
.spi button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.spi :focus-visible{outline:3px solid var(--spi-i);outline-offset:2px}
.spi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:28px;align-items:center}
.spi-map{position:relative;aspect-ratio:1;max-width:400px;width:100%;justify-self:center}
.spi svg{width:100%;height:100%;overflow:visible;display:block}
.spi-line{fill:none;stroke:var(--spi-a);stroke-width:11;stroke-linecap:round;transition:stroke-dashoffset 1.3s cubic-bezier(.45,0,.2,1)}
.spi-base{fill:none;stroke:color-mix(in srgb,var(--spi-i) 9%,transparent);stroke-width:11;stroke-linecap:round}
.spi-map>b{position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(34px,6vw,48px);font-weight:650;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.spi ol{margin:0;padding:0;list-style:none}
.spi li button{all:unset;box-sizing:border-box;width:100%;min-height:60px;padding:11px 0;border-top:1px solid color-mix(in srgb,var(--spi-i) 12%,transparent);display:grid;grid-template-columns:1fr auto;gap:2px 12px;cursor:pointer;transition:opacity .35s}
.spi li button:disabled{opacity:.3;cursor:default}
.spi li button:focus-visible{outline:3px solid var(--spi-i);outline-offset:2px}
.spi li b{font-weight:650}.spi li span{grid-column:1/-1;font-size:15px;line-height:1.35}
.spi li[data-on] b{color:var(--spi-a)}
@media (prefers-reduced-motion:reduce){.spi,.spi *{transition:none!important;animation:none!important}}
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

export function Spiral({ rounds, goal = 90, seconds = 1.9, label = "Rounds", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: SpiralProps) {
  const root = useRef<HTMLElement>(null);
  const step = usePlay(root, rounds.length, seconds);
  const [pick, setPick] = useState<number | null>(null);
  const n = rounds.length;
  const on = pick ?? step - 1;
  const line = useMemo(() => {
    const pts: [number, number][] = [];
    let len = 0;
    const ends: number[] = [];
    for (let i = 0; i <= n * 60; i++) {
      const u = i / (n * 60);
      const r = 186 - u * 118;
      const a = u * n * Math.PI * 2 - Math.PI / 2;
      const p: [number, number] = [200 + Math.cos(a) * r, 200 + Math.sin(a) * r];
      const l = pts.at(-1);
      if (l) len += Math.hypot(p[0] - l[0], p[1] - l[1]);
      pts.push(p);
      if (i && i % 60 === 0) ends.push(len);
    }
    return { d: `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}`, len, ends, spots: ends.map((_, i) => pts[(i + 1) * 60]!) };
  }, [n]);
  const far = on >= 0 ? line.ends[on]! : 0;
  const score = on >= 0 ? rounds[on]!.score : 0;
  return (
    <section ref={root} aria-label={label} className={`spi${className ? ` ${className}` : ""}`} style={{ "--spi-i": ink, "--spi-p": paper, "--spi-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-spiral" precedence="default">{CSS}</style>
      <div className="spi-map">
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <path className="spi-base" d={line.d} />
          <path className="spi-line" d={line.d} style={{ strokeDasharray: `${line.len} ${line.len}`, strokeDashoffset: line.len - far, opacity: far ? 1 : 0 }} />
          {line.spots.map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="11" fill={i <= on ? accent : paper} stroke={i <= on ? paper : ink} strokeOpacity={i <= on ? 1 : 0.2} strokeWidth="4" style={{ transition: "fill .3s .9s" }} />)}
        </svg>
        <b aria-hidden="true">{score || ""}</b>
      </div>
      <ol>{rounds.map((r, i) => <li key={r.id} data-on={i === on || undefined}><button type="button" disabled={i >= step} aria-pressed={i === on} onClick={() => setPick(i)}><b>{r.title}</b><b>{i < step ? `${r.score}${r.score >= goal ? ", good" : ""}` : ""}</b><span>{r.note}</span></button></li>)}</ol>
    </section>
  );
}
