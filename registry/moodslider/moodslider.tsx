"use client";

/**
 * MoodSlider: a question you answer with a face. Pull it and it goes from miserable to delighted, let go and you see what others felt.
 *
 * The idea comes from the emoji slider in Instagram stories. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type MoodSliderProps = {
  question: string;
  /** What others said on average, from 0 to 100. Shown once you have answered. */
  average?: number;
  onRate?: (value: number) => void;
  /** Said after the answer. */
  thanks?: (value: number, average?: number) => string;
  /** Colours of the track, from bad to good. */
  colors?: [string, string, string];
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.mds{box-sizing:border-box;width:100%;color:var(--mds-i);background:var(--mds-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.mds *{box-sizing:border-box}
.mds p,.mds ul,.mds ol{margin:0;padding:0;list-style:none}
:where(.mds) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.mds :focus-visible{outline:3px solid var(--mds-i);outline-offset:2px}
.mds{border-radius:30px;padding:30px 26px 22px;text-align:center}
.mds-q{font-size:clamp(25px,6vw,34px);line-height:1.08;font-weight:650;letter-spacing:-.045em;text-wrap:balance}
.mds-t{position:relative;height:14px;margin:74px 30px 0;border-radius:7px;background:color-mix(in srgb,var(--mds-i) 13%,var(--mds-p))}.mds-hit{position:absolute;inset:-46px -30px -30px;cursor:grab;touch-action:pan-y;border-radius:24px;user-select:none;-webkit-user-select:none}.mds-hit:active{cursor:grabbing}.mds-hit[data-done]{cursor:default}
.mds-f{position:absolute;left:0;top:0;bottom:0;border-radius:7px;pointer-events:none}
.mds-face{position:absolute;top:50%;width:60px;height:60px;margin:-30px;pointer-events:none;transform-origin:50% 86%;transition:transform .3s cubic-bezier(.3,1.7,.4,1)}.mds-face svg,.mds-fly svg{width:100%;height:100%;display:block;overflow:visible}
.mds-t[data-anim] .mds-face,.mds-t[data-anim] .mds-f{transition:left .4s cubic-bezier(.3,1.3,.4,1),width .4s cubic-bezier(.3,1.3,.4,1),transform .3s cubic-bezier(.3,1.7,.4,1)}
.mds-avg{position:absolute;top:50%;width:26px;height:26px;margin:-13px;border-radius:50%;background:var(--mds-p);border:6px solid var(--mds-i);animation:mds-pop .45s .25s cubic-bezier(.3,1.8,.4,1) both;pointer-events:none}@keyframes mds-pop{from{transform:scale(0)}}
.mds-fly{position:absolute;top:-30px;width:34px;height:34px;margin-left:-17px;pointer-events:none;animation:mds-up 1.100s calc(var(--n)*70ms) cubic-bezier(.2,.7,.4,1) both}@keyframes mds-up{0%{transform:scale(.2);opacity:0}15%{opacity:1}65%{opacity:1}to{transform:translate(var(--dx),-120px) scale(var(--s)) rotate(var(--ro));opacity:0}}
.mds-say{display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;margin-top:34px;font-weight:600}.mds-say button{height:44px;padding:0 16px;border:0;border-radius:22px;background:color-mix(in srgb,var(--mds-i) 9%,var(--mds-p));font-weight:600;cursor:pointer}
@media (prefers-reduced-motion:reduce){.mds,.mds *{transition:none!important;animation:none!important}}
`;

const mix = (a: string, b: string, t: number) => { const c = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t)).join(" ")})`; };

/** One face for every value: the mouth bends, the eyes open, and at the end it laughs. */
function Face({ v, color }: { v: number; color: string }) {
  const m = (v - 50) / 50, open = Math.max(0, (v - 72) / 28), sad = Math.max(0, (28 - v) / 28);
  const end = 40 - m * 3, dip = end + m * 13, n = (x: number) => x.toFixed(2);
  return (
    <svg viewBox="0 0 60 60" aria-hidden>
      <circle cx="30" cy="30" r="28" fill={color} />
      <g fill="none" stroke="#111113" strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round">
        {v > 88 ? <path d="M14 26q5-8 10 0M36 26q5-8 10 0" /> : <g fill="#111113" stroke="none"><ellipse cx="20" cy="24" rx="3.700" ry={n(3.7 + open * 1.4 - sad * 1)} /><ellipse cx="40" cy="24" rx="3.700" ry={n(3.7 + open * 1.4 - sad * 1)} /></g>}
        {sad > 0 ? <path d={`M12 ${n(17 - sad)}l11 ${n(-4 * sad)}M48 ${n(17 - sad)}l-11 ${n(-4 * sad)}`} opacity={n(Math.min(1, sad * 2))} /> : null}
        <path d={`M17 ${n(end)}Q30 ${n(dip + open * 7)} 43 ${n(end)}${open > 0 ? `Q30 ${n(end + 3 * (1 - open))} 17 ${n(end)}z` : ""}`} fill={open > 0 ? "#111113" : "none"} />
      </g>
    </svg>
  );
}

export function MoodSlider({ question, average, onRate, thanks = (v, a) => (a === undefined ? "Thank you" : Math.abs(v - a) < 8 ? "Most people feel the same" : v > a ? "You are happier than most" : "You are harder to please than most"), colors = ["#ff5a4a", "#ffd21f", "#3ecf6a"], ink = "#111113", paper = "#ffffff", className, style }: MoodSliderProps) {
  const track = useRef<HTMLDivElement>(null);
  const hand = useRef(false);
  const [v, setV] = useState(50);
  const [drag, setDrag] = useState(false);
  const [tilt, setTilt] = useState(0);
  const [done, setDone] = useState(false);
  const last = useRef(50);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(calm.current), []);
  const color = v < 50 ? mix(colors[0], colors[1], v / 50) : mix(colors[1], colors[2], (v - 50) / 50);
  const put = (n: number) => {
    const to = Math.max(0, Math.min(100, n));
    setTilt(Math.max(-16, Math.min(16, (last.current - to) * 4)));
    last.current = to;
    setV(to);
    clearTimeout(calm.current);
    calm.current = setTimeout(() => setTilt(0), 90);
  };
  const read = (e: PointerEvent) => { const r = track.current!.getBoundingClientRect(); put(((e.clientX - r.left) / r.width) * 100); };
  const rate = () => { setDone(true); setDrag(false); onRate?.(Math.round(v)); };
  const size = 0.86 + (v / 100) * 0.34 + (drag ? 0.22 : 0);
  return (
    <div className={`mds${className ? ` ${className}` : ""}`} style={{ "--mds-i": ink, "--mds-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-moodslider" precedence="default">{CSS}</style>
      <p className="mds-q">{question}</p>
      <div ref={track} className="mds-t" data-anim={drag ? undefined : ""}>
        <div className="mds-f" style={{ width: `${v}%`, background: color }} />
        {done && average !== undefined ? <span className="mds-avg" style={{ left: `${average}%` }} /> : null}
        <div className="mds-face" style={{ left: `${v}%`, transform: `translateY(${drag ? -16 : 0}px) rotate(${tilt}deg) scale(${size.toFixed(3)})` }}><Face v={v} color={color} /></div>
        {done ? Array.from({ length: 7 }, (_, n) => <span key={n} className="mds-fly" aria-hidden style={{ left: `${v}%`, "--n": n, "--dx": `${[-46, 30, -14, 58, -70, 10, 44][n]}px`, "--s": 0.6 + (n % 3) * 0.3, "--ro": `${(n % 2 ? 1 : -1) * 18}deg` } as CSSProperties}><Face v={v} color={color} /></span>) : null}
        <div
          className="mds-hit" data-done={done ? "" : undefined} role="slider" tabIndex={0} aria-label={question} aria-disabled={done} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)}
          onPointerDown={(e) => { if (done || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); hand.current = true; setDrag(true); read(e); }}
          onPointerMove={(e) => hand.current && read(e)} onPointerUp={() => { if (hand.current) { hand.current = false; rate(); } }} onPointerCancel={() => { hand.current = false; setDrag(false); }}
          onKeyDown={(e: KeyboardEvent) => { if (done) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); return rate(); } const to = { ArrowRight: v + 5, ArrowUp: v + 5, ArrowLeft: v - 5, ArrowDown: v - 5, Home: 0, End: 100 }[e.key]; if (to === undefined) return; e.preventDefault(); put(to); }}
        />
      </div>
      <div className="mds-say"><span role="status">{done ? thanks(Math.round(v), average) : "Pull the face"}</span>{done ? <button type="button" onClick={() => { setDone(false); put(50); }}>Change</button> : null}</div>
    </div>
  );
}
