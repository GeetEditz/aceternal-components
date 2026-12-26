"use client";

/**
 * EaseCurve: a motion you can shape. Pull the two handles, and a ball shows at once how it feels, with a trail of where it was.
 *
 * The idea comes from the easing editor in Figma. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type Bezier = [number, number, number, number];

export type EaseCurveProps = {
  /** The same four numbers as cubic-bezier() in CSS. */
  value: Bezier;
  onChange: (v: Bezier) => void;
  /** Named curves to start from. */
  presets?: { name: string; value: Bezier }[];
  /** Length of the preview in milliseconds. */
  duration?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ecv{box-sizing:border-box;width:100%;color:var(--ecv-i);background:var(--ecv-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.ecv *{box-sizing:border-box}
.ecv p,.ecv ul,.ecv ol{margin:0;padding:0;list-style:none}
:where(.ecv) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.ecv :focus-visible{outline:3px solid var(--ecv-i);outline-offset:2px}
.ecv-g{position:relative;aspect-ratio:1/1.12;border-radius:22px;background:color-mix(in srgb,var(--ecv-i) 5%,var(--ecv-p));touch-action:none;user-select:none;-webkit-user-select:none}.ecv-g svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.ecv-h{position:absolute;width:52px;height:52px;margin:-26px;border-radius:50%;cursor:grab;display:grid;place-items:center}.ecv-h:active{cursor:grabbing}.ecv-h::after{content:"";width:22px;height:22px;border-radius:50%;background:var(--ecv-a);border:4px solid var(--ecv-p);box-shadow:0 0 0 2px var(--ecv-a);transition:transform .2s cubic-bezier(.3,1.7,.4,1)}.ecv-h:active::after{transform:scale(1.25)}
.ecv-run{position:relative;height:56px;margin:18px 28px 8px}.ecv-run i{position:absolute;top:50%;width:12px;height:12px;margin:-6px;border-radius:50%;background:var(--ecv-a);opacity:.28}.ecv-run b{position:absolute;top:50%;width:40px;height:40px;margin:-20px;border-radius:50%;background:var(--ecv-a)}
.ecv-set{display:grid;grid-template-columns:repeat(auto-fit,minmax(54px,1fr));gap:6px}.ecv-set button{border:0;border-radius:16px;padding:10px 0 9px;background:color-mix(in srgb,var(--ecv-i) 6%,var(--ecv-p));cursor:pointer;font-size:15px!important;font-weight:600!important;transition:background-color .2s,color .2s}.ecv-set button svg{display:block;width:34px;height:34px;margin:0 auto 5px;overflow:visible}.ecv-set button[aria-pressed="true"]{background:var(--ecv-i);color:var(--ecv-p)}
.ecv-copy{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:52px;margin-top:10px;padding:0 18px;border:0;border-radius:16px;background:color-mix(in srgb,var(--ecv-i) 6%,var(--ecv-p));cursor:pointer;font-weight:600!important;font-variant-numeric:tabular-nums;text-align:left}.ecv-copy span:last-child{color:color-mix(in srgb,var(--ecv-a) 80%,var(--ecv-i))}
@media (prefers-reduced-motion:reduce){.ecv,.ecv *{transition:none!important;animation:none!important}}
`;

const FIRST = [
  { name: "Even", value: [0, 0, 1, 1] }, { name: "Gentle", value: [0.45, 0, 0.2, 1] }, { name: "Quick", value: [0.15, 0.9, 0.25, 1] },
  { name: "Heavy", value: [0.75, 0, 0.9, 0.4] }, { name: "Bouncy", value: [0.35, 1.5, 0.5, 1] },
] as { name: string; value: Bezier }[];

/** Where the motion is at a moment, both from 0 to 1. */
const ease = ([x1, y1, x2, y2]: Bezier, t: number) => {
  const f = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (f(x1, x2, m) < t) lo = m; else hi = m; }
  return f(y1, y2, (lo + hi) / 2);
};
const near = (a: Bezier, b: Bezier) => a.every((v, i) => Math.abs(v - b[i]!) < 0.006);
// The graph shows heights from -0.4 to 1.4, with some air left and right.
const X = (x: number) => 9 + x * 82, Y = (y: number) => 90 - y * 58;
const n2 = (v: number) => String(+v.toFixed(2));

export function EaseCurve({ value, onChange, presets = FIRST, duration = 900, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: EaseCurveProps) {
  const graph = useRef<HTMLDivElement>(null);
  const hand = useRef<{ k: 0 | 1; dx: number; dy: number } | null>(null);
  const [see, setSee] = useState<Bezier>(value);
  const [at, setAt] = useState(1);
  const [copied, setCopied] = useState(false);
  const now = useRef<Bezier>(value);
  const morph = useRef(0), ball = useRef(0), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => { cancelAnimationFrame(morph.current); cancelAnimationFrame(ball.current); clearTimeout(timer.current); }, []);
  const play = (wait = 0) => {
    cancelAnimationFrame(ball.current);
    clearTimeout(timer.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setAt(1);
    setAt(0);
    timer.current = setTimeout(() => {
      let t0 = 0;
      const tick = (n: number) => { t0 ||= n; const t = Math.min(1, (n - t0) / duration); setAt(t); if (t < 1) ball.current = requestAnimationFrame(tick); };
      ball.current = requestAnimationFrame(tick);
    }, wait);
  };
  const key = value.join();
  useEffect(() => {
    // Under your hand it follows at once. From a preset it bends over.
    const to = key.split(",").map(Number) as Bezier;
    cancelAnimationFrame(morph.current);
    const put = (v: Bezier) => { now.current = v; setSee(v); };
    const from = now.current;
    const calm = !!hand.current || near(from, to) || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t0 = 0;
    const tick = (n: number) => { t0 ||= n; const t = calm ? 1 : Math.min(1, (n - t0) / 380), e = 1 - (1 - t) ** 3; put(to.map((v, i) => from[i]! + (v - from[i]!) * e) as Bezier); if (t < 1) morph.current = requestAnimationFrame(tick); };
    morph.current = requestAnimationFrame(tick);
  }, [key]);
  const set = (k: 0 | 1, x: number, y: number) => { const v = [...value] as Bezier; v[k * 2] = +Math.max(0, Math.min(1, x)).toFixed(2); v[k * 2 + 1] = +Math.max(-0.35, Math.min(1.5, y)).toFixed(2); onChange(v); };
  const place = (e: PointerEvent) => { const r = graph.current!.getBoundingClientRect(); return [(((e.clientX - r.left) / r.width) * 100 - 9) / 82, (90 - ((e.clientY - r.top) / r.height) * 112) / 58] as const; };
  const [x1, y1, x2, y2] = see;
  const path = (v: Bezier) => `M${X(0)} ${Y(0)}C${X(v[0]).toFixed(2)} ${Y(v[1]).toFixed(2)} ${X(v[2]).toFixed(2)} ${Y(v[3]).toFixed(2)} ${X(1)} ${Y(1)}`;
  const text = `cubic-bezier(${value.map(n2).join(", ")})`;
  const where = ease(see, at);
  const handle = (k: 0 | 1) => (
    <div
      className="ecv-h" role="slider" tabIndex={0} aria-label={k ? "How it arrives" : "How it leaves"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value[k * 2]! * 100)} aria-valuetext={`${n2(value[k * 2]!)} across, ${n2(value[k * 2 + 1]!)} up`}
      style={{ left: `${X(see[k * 2]!)}%`, top: `${(Y(see[k * 2 + 1]!) / 112) * 100}%` }}
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); const [x, y] = place(e); hand.current = { k, dx: value[k * 2]! - x, dy: value[k * 2 + 1]! - y }; }}
      onPointerMove={(e) => { const h = hand.current; if (!h) return; const [x, y] = place(e); set(k, x + h.dx, y + h.dy); }}
      onPointerUp={() => { if (!hand.current) return; hand.current = null; play(120); }} onPointerCancel={() => { hand.current = null; }}
      onKeyDown={(e: KeyboardEvent) => { const s = e.shiftKey ? 0.1 : 0.02, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key]; if (!d) return; e.preventDefault(); set(k, value[k * 2]! + d[0]!, value[k * 2 + 1]! + d[1]!); play(300); }}
    />
  );
  return (
    <div className={`ecv${className ? ` ${className}` : ""}`} style={{ "--ecv-i": ink, "--ecv-p": paper, "--ecv-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-easecurve" precedence="default">{CSS}</style>
      <div ref={graph} className="ecv-g">
        <svg viewBox="0 0 100 112" aria-hidden>
          <path d={`M${X(0)} ${Y(0)}H${X(1)}M${X(0)} ${Y(1)}H${X(1)}`} stroke={ink} strokeOpacity=".2" strokeWidth=".5" strokeDasharray="1.500 1.500" />
          <path d={`M${X(0)} ${Y(0)}L${X(x1)} ${Y(y1)}M${X(1)} ${Y(1)}L${X(x2)} ${Y(y2)}`} stroke={accent} strokeWidth=".8" strokeLinecap="round" />
          <path d={path(see)} fill="none" stroke={ink} strokeWidth="1.800" strokeLinecap="round" />
          <circle cx={X(0)} cy={Y(0)} r="1.700" fill={ink} /><circle cx={X(1)} cy={Y(1)} r="1.700" fill={ink} />
          {at > 0 && at < 1 ? <circle cx={X(at)} cy={Y(where)} r="2.600" fill={accent} /> : null}
        </svg>
        {handle(0)}{handle(1)}
      </div>
      <div className="ecv-run" aria-hidden>{Array.from({ length: 19 }, (_, i) => <i key={i} style={{ left: `${(ease(see, i / 18) * 100).toFixed(2)}%` }} />)}<b style={{ left: `${(where * 100).toFixed(2)}%` }} /></div>
      <div className="ecv-set" role="group" aria-label="Curves to start from">
        {presets.map((p) => <button key={p.name} type="button" aria-pressed={near(p.value, value)} onClick={() => { onChange(p.value); play(200); }}><svg viewBox="9 32 82 58" fill="none" aria-hidden><path d={path(p.value)} stroke="currentColor" strokeWidth="7" strokeLinecap="round" /></svg>{p.name}</button>)}
      </div>
      <button type="button" className="ecv-copy" onClick={() => { navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }, () => {}); }}><span>{text}</span><span role="status">{copied ? "Copied" : "Copy"}</span></button>
    </div>
  );
}
