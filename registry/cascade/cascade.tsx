"use client";

/**
 * Cascade: a quick one answers first, a stronger one takes what it is not sure of, and people the rest. Slide how sure it must be and the squares move down.
 *
 * The idea comes from Model Cascade by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type CascadeStage = { id: string; name: string; note: string; color: string; /** Cost of one answer. */ cost: number };
export type CascadeProps = {
  /** The quick one, the strong one, people. */
  stages: [CascadeStage, CascadeStage, CascadeStage];
  /** How sure the quick one is of each request, 0 to 1. */
  sure: number[];
  defaultLimit?: number;
  money?: (n: number) => string;
  slideText?: string;
  onChange?: (limit: number) => void;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.csc{box-sizing:border-box;width:100%;color:var(--csc-i);background:var(--csc-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.csc *{box-sizing:border-box}
.csc p,.csc ul,.csc ol{margin:0;padding:0;list-style:none}
:where(.csc) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.csc :focus-visible{outline:3px solid var(--csc-i);outline-offset:2px}
.csc-map{position:relative;overflow:hidden}
.csc-map>div{position:absolute;left:0;right:0;border-radius:18px;background:color-mix(in srgb,var(--csc-i) 6%,var(--csc-p));padding:13px 16px;display:flex;align-items:baseline;gap:9px;white-space:nowrap}.csc-map>div b{font-weight:650}.csc-map>div em{margin-left:auto;font-style:normal;font-size:21px;font-weight:650;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.csc-map>div span{overflow:hidden;text-overflow:ellipsis}
.csc-map>i{position:absolute;left:0;top:0;border-radius:27%;transition:transform .7s cubic-bezier(.4,1.12,.4,1),background .5s}
.csc-low{display:grid;grid-template-columns:1fr auto auto;gap:14px 34px;align-items:center;margin-top:20px}.csc-low div{display:grid;line-height:1.2}.csc-low div b{font-size:28px;font-weight:650;letter-spacing:-.04em;font-variant-numeric:tabular-nums}.csc-low div span{font-size:15px}
.csc-low label{display:grid;gap:3px;font-weight:600}
.csc input{appearance:none;-webkit-appearance:none;width:100%;height:44px;margin:0;background:none;cursor:pointer;border-radius:12px}
.csc input::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:linear-gradient(to right,var(--csc-i) var(--f),color-mix(in srgb,var(--csc-i) 12%,transparent) 0)}.csc input::-moz-range-track{height:12px;border-radius:6px;background:linear-gradient(to right,var(--csc-i) var(--f),color-mix(in srgb,var(--csc-i) 12%,transparent) 0)}
.csc input::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:30px;margin-top:-9px;border-radius:50%;background:var(--csc-i);border:5px solid var(--csc-p);box-shadow:0 0 0 2px var(--csc-i)}.csc input::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--csc-i);border:5px solid var(--csc-p);box-shadow:0 0 0 2px var(--csc-i)}
@media (max-width:620px){.csc-low{grid-template-columns:1fr 1fr}.csc-low label{grid-column:1/-1}}
@media (prefers-reduced-motion:reduce){.csc,.csc *{transition:none!important;animation:none!important}}
`;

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

export function Cascade({ stages, sure, defaultLimit = 0.6, money = (n) => `$${n.toFixed(2)}`, slideText = "How sure it must be", onChange, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: CascadeProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const [limit, setLimit] = useState(defaultLimit);
  const all = sure.length;
  // The strong one is right more often, so it can take most of what is left.
  const where = sure.map((s) => (s >= limit ? 0 : s >= limit * 0.42 ? 1 : 2));
  const per = Math.max(14, Math.min(40, Math.floor((w - 26) / 21)));
  const size = (w - 32) / per;
  const rows = Math.ceil(all / per);
  // Each stage is as tall as it can ever need to be when all requests end there, but never less than one row.
  const need = [0, 1, 2].map((s) => Math.max(1, Math.ceil(where.filter((q) => q === s).length / per)));
  const tops = need.map((_, i) => need.slice(0, i).reduce((a, n) => a + n * size + 72, 0));
  const H = (rows + 2) * size + 3 * 72 - 8;
  const seen = [0, 0, 0];
  const place = where.map((s) => {
    const k = seen[s]!++;
    return { s, x: 16 + (k % per) * size, y: tops[s]! + 48 + Math.floor(k / per) * size };
  });
  const cost = where.reduce<number>((a, s) => a + stages.slice(0, s + 1).reduce((b, q) => b + q.cost, 0), 0);
  return (
    <section ref={root} aria-label={stages.map((s) => s.name).join(", then ")} className={`csc${className ? ` ${className}` : ""}`} style={{ "--csc-i": ink, "--csc-p": paper, "--csc-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-cascade" precedence="default">{CSS}</style>
      <div className="csc-map" style={{ height: H }}>
        {stages.map((s, i) => <div key={s.id} style={{ top: 0, transform: `translateY(${tops[i]}px)`, height: need[i]! * size + 64, transition: "transform .6s cubic-bezier(.3,1.1,.3,1),height .6s cubic-bezier(.3,1.1,.3,1)" }}><b>{s.name}</b><span>{s.note}</span><em>{Math.round((seen[i]! / all) * 100)}%</em></div>)}
        {place.map((p, i) => <i key={i} style={{ width: size - 4, height: size - 4, background: stages[p.s]!.color, transform: `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`, transitionDelay: `${(i * 7) % 160}ms` }} />)}
      </div>
      <div className="csc-low">
        <label>{slideText}: {Math.round(limit * 100)}%<input type="range" min="0" max="100" value={Math.round(limit * 100)} style={{ "--f": `${limit * 100}%` } as CSSProperties} onChange={(e) => { const v = Number(e.target.value) / 100; setLimit(v); onChange?.(v); }} /></label>
        <div><b>{money((cost / all) * 1000)}</b><span>for 1,000 answers</span></div>
        <div><b>{seen[2]}</b><span>of {all} for people</span></div>
      </div>
    </section>
  );
}
