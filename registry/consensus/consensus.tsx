"use client";

/**
 * Consensus: several people or models answer the same question, round by round. Their lines swing over when they change their mind, until most agree.
 *
 * The idea comes from Agent Consensus by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type Voter = { id: string; name: string; color: string; /** Index of the answer in each round. */ votes: number[] };
export type ConsensusProps = {
  answers: string[];
  voters: Voter[];
  /** Seconds for each round. */
  seconds?: number;
  roundText?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.con{box-sizing:border-box;width:100%;color:var(--con-i);background:var(--con-p);font-size:16px;letter-spacing:-.01em}
.con button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.con :focus-visible{outline:3px solid var(--con-i);outline-offset:2px}
.con-map{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(40px,.8fr) minmax(0,1.3fr);align-items:center}
.con-map svg{width:100%;height:100%;position:absolute;inset:0;overflow:visible;pointer-events:none}
.con ul{margin:0;padding:0;list-style:none;display:grid}
.con li{display:flex;align-items:center;gap:10px;font-weight:600;box-sizing:border-box}
.con-who li::before{content:"";width:14px;height:14px;border-radius:50%;background:var(--c);flex:none}
.con-to li{position:relative;padding:0 16px;border-radius:14px;overflow:hidden;background:color-mix(in srgb,var(--con-i) 7%,transparent);isolation:isolate}
.con-to li::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--con-a);transform-origin:0 0;transform:scaleX(var(--n));transition:transform .8s cubic-bezier(.3,1.1,.3,1)}
.con-to li[data-most]{color:#fff}.con-to li:not([data-most])::before{opacity:.16}
.con-to b{font-weight:650;font-variant-numeric:tabular-nums}
.con p{margin:18px 0 0;font-weight:550}
.con path{fill:none;stroke-width:5;stroke-linecap:round}
@media (prefers-reduced-motion:reduce){.con,.con *{transition:none!important;animation:none!important}}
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

export function Consensus({ answers, voters, seconds = 1.8, roundText = "Round", label = "Agreement", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: ConsensusProps) {
  const root = useRef<HTMLElement>(null);
  const rounds = Math.max(...voters.map((v) => v.votes.length));
  const round = usePlay(root, rounds - 1, seconds);
  const lines = useRef<(SVGPathElement | null)[]>([]);
  const at = useRef<number[]>([]);
  const vote = (v: Voter, r = round) => v.votes[Math.min(r, v.votes.length - 1)]!;
  const count = answers.map((_, i) => voters.filter((v) => vote(v) === i).length);
  const most = count.indexOf(Math.max(...count));
  const H = Math.max(voters.length * 52, answers.length * 72);
  useEffect(() => {
    const goal = voters.map((v) => ((v.votes[Math.min(round, v.votes.length - 1)]! + 0.5) / answers.length) * 100);
    const from = at.current.length === goal.length ? [...at.current] : goal;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      let busy = false;
      voters.forEach((_, i) => {
        const u = calm ? 1 : Math.max(0, Math.min(1, (t - t0 - i * 60) / 900));
        if (u < 1) busy = true;
        // Swings a little too far and settles.
        const e = u === 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 7);
        const y = from[i]! + (goal[i]! - from[i]!) * e;
        at.current[i] = y;
        const y0 = ((i + 0.5) / voters.length) * 100;
        lines.current[i]?.setAttribute("d", `M0 ${y0}C50 ${y0} 50 ${y} 100 ${y}`);
      });
      if (busy) frame = requestAnimationFrame(tick);
    };
    tick(t0);
    return () => cancelAnimationFrame(frame);
  }, [round, voters, answers.length]);
  return (
    <section ref={root} aria-label={label} className={`con${className ? ` ${className}` : ""}`} style={{ "--con-i": ink, "--con-p": paper, "--con-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-consensus" precedence="default">{CSS}</style>
      <div className="con-map" style={{ height: H }}>
        <ul className="con-who" style={{ height: H }}>{voters.map((v) => <li key={v.id} style={{ "--c": v.color } as CSSProperties}>{v.name}</li>)}</ul>
        <div style={{ position: "relative", height: H }} aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">{voters.map((v, i) => <path key={v.id} ref={(e) => void (lines.current[i] = e)} stroke={v.color} vectorEffect="non-scaling-stroke" />)}</svg></div>
        <ul className="con-to" style={{ height: H, gap: 10 }}>{answers.map((a, i) => <li key={a} data-most={(i === most && count[i]! > voters.length / 2) || undefined} style={{ "--n": count[i]! / voters.length } as CSSProperties}>{a}<b>{count[i]}</b></li>)}</ul>
      </div>
      <p aria-live="polite">{roundText} {round + 1} of {rounds}: {count[most]} of {voters.length} say {answers[most]}</p>
    </section>
  );
}
