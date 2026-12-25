"use client";

/**
 * RuleTable: a decision made by rules. The request sits on top, the rules are tried one after another, and the first that fits lights up.
 *
 * The idea comes from Decision Table by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export type Rule = { id: string; /** For each column: words to show and whether a value fits. */ when: Record<string, { text: string; fits: (v: number | string) => boolean }>; then: string; color: string };
export type RuleTableProps = {
  columns: { id: string; label: string; format?: (v: number | string) => string }[];
  rules: Rule[];
  /** The requests to choose from. */
  requests: { id: string; name: string; values: Record<string, number | string> }[];
  /** Seconds for each rule. */
  pace?: number;
  thenText?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rtb{box-sizing:border-box;width:100%;color:var(--rtb-i);background:var(--rtb-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.rtb *{box-sizing:border-box}
.rtb p,.rtb ul,.rtb ol{margin:0;padding:0;list-style:none}
:where(.rtb) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.rtb :focus-visible{outline:3px solid var(--rtb-i);outline-offset:2px}
.rtb-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--rtb-i) 8%,transparent)}
.rtb-who{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.rtb-btn[aria-pressed=true]{background:var(--rtb-i);color:var(--rtb-p)}
.rtb-row{display:grid;grid-template-columns:34px repeat(var(--n),1fr) 1.15fr;gap:8px;align-items:center;min-height:54px;padding:0 14px;border-radius:16px;transition:background .25s,opacity .3s,color .25s,transform .4s cubic-bezier(.3,1.6,.4,1)}
.rtb-row>*{min-width:0}
.rtb-ask{background:color-mix(in srgb,var(--rtb-i) 6%,var(--rtb-p));font-weight:650;margin-bottom:8px;min-height:74px}.rtb-row.rtb-ask>span{display:grid;gap:0;line-height:1.25}.rtb-ask span em{font-style:normal;font-weight:500;font-size:15px}
.rtb-row[data-s=no]{opacity:.42}.rtb-row[data-s=now]{background:color-mix(in srgb,var(--rtb-i) 6%,var(--rtb-p))}.rtb-row[data-s=yes]{background:var(--c);color:#fff;transform:scale(1.015)}
.rtb-row>span{display:flex;align-items:center;gap:7px}.rtb-row svg{flex:none}
.rtb-row>b{font-weight:650;display:flex;align-items:center;gap:9px}.rtb-row>b i{flex:none;width:12px;height:12px;border-radius:4px;background:var(--c)}.rtb-row[data-s=yes]>b i{background:#fff}
@media (max-width:640px){.rtb-row:not(.rtb-ask){display:flex;flex-wrap:wrap;gap:3px 12px;padding:11px 14px;margin-bottom:4px}.rtb-row>em{width:auto}.rtb-row>span[data-any]{display:none}.rtb-row>b{margin-left:auto}.rtb-ask{grid-template-columns:repeat(var(--n),1fr);padding:10px 14px}.rtb-ask>em,.rtb-ask>b{display:none}}
.rtb-row>em{font-style:normal;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.rtb,.rtb *{transition:none!important;animation:none!important}}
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

export function RuleTable({ columns, rules, requests, pace = 0.55, thenText = "Then", label = "Rules", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: RuleTableProps) {
  const root = useRef<HTMLElement>(null);
  const [ask, setAsk] = useState(0);
  const req = requests[ask]!;
  const test = (r: Rule, c: string) => !r.when[c] || r.when[c].fits(req.values[c]!);
  const hit = rules.findIndex((r) => columns.every((c) => test(r, c.id)));
  const last = hit < 0 ? rules.length : hit + 1;
  return (
    <section ref={root} aria-label={label} className={`rtb${className ? ` ${className}` : ""}`} style={{ "--rtb-i": ink, "--rtb-p": paper, "--rtb-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-ruletable" precedence="default">{CSS}</style>
      <div className="rtb-who">{requests.map((r, i) => <button key={r.id} type="button" className="rtb-btn" aria-pressed={i === ask} onClick={() => setAsk(i)}>{r.name}</button>)}</div>
      <div style={{ "--n": columns.length } as CSSProperties}>
        <div className="rtb-row rtb-ask"><em />{columns.map((c) => <span key={c.id}><em>{c.label}</em>{c.format ? c.format(req.values[c.id]!) : req.values[c.id]}</span>)}<b>{thenText}</b></div>
        <Try key={ask} root={root} last={last} pace={pace}>{(n) => rules.map((r, i) => {
          const s = i < n - 1 || (i < n && i !== hit) ? "no" : i === n - 1 ? "yes" : i === n && n < last ? "now" : "idle";
          return (
            <div key={r.id} className="rtb-row" data-s={s} style={{ "--c": r.color } as CSSProperties}>
              <em>{i + 1}</em>
              {columns.map((c) => {
                const w = r.when[c.id];
                const ok = test(r, c.id);
                return <span key={c.id} data-any={w ? undefined : ""}>{w ? <>{w.text}{s !== "idle" && s !== "now" ? <svg width="15" height="15" viewBox="0 0 15 15" aria-label={ok ? "fits" : "does not fit"}><path d={ok ? "M3 8l3.2 3.2L12 4.5" : "M4 4l7 7M11 4l-7 7"} fill="none" stroke={s === "yes" ? "#fff" : ok ? "#0b7a50" : "#d8330f"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}</> : "any"}</span>;
              })}
              <b><i />{r.then}</b>
            </div>
          );
        })}</Try>
      </div>
      <p role="status" style={{ position: "absolute", clipPath: "inset(50%)" }}>{req.name}: {hit < 0 ? "no rule fits" : `${rules[hit]!.then}, rule ${hit + 1}`}</p>
    </section>
  );
}
function Try({ root, last, pace, children }: { root: RefObject<HTMLElement | null>; last: number; pace: number; children: (n: number) => ReactNode }) {
  return children(usePlay(root, last, pace));
}
