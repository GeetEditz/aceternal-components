"use client";

/**
 * Develop: a photo editor with one ruler. Choose what to change, pull the ruler, and press the picture to see how it was.
 *
 * The idea comes from editing in Photos on the iPhone. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type Tune = "light" | "contrast" | "colour" | "warmth" | "edges";

export type DevelopProps = {
  /** The picture: an image, or anything else that fills its space. */
  children: ReactNode;
  /** Numbers from -100 to 100. What is missing is 0. */
  value: Partial<Record<Tune, number>>;
  onChange: (v: Partial<Record<Tune, number>>) => void;
  /** What can be changed, in this order. */
  tunes?: Tune[];
  /** Names of what can be changed. */
  names?: Record<Tune, string>;
  /** Width of the picture for a height of 1. */
  ratio?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.dvl{box-sizing:border-box;width:100%;color:var(--dvl-i);background:var(--dvl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.dvl *{box-sizing:border-box}
.dvl p,.dvl ul,.dvl ol{margin:0;padding:0;list-style:none}
:where(.dvl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.dvl :focus-visible{outline:3px solid var(--dvl-i);outline-offset:2px}
.dvl-v{position:relative;overflow:hidden;border-radius:22px;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:pan-y}.dvl-v>*{position:absolute;inset:0;pointer-events:none}.dvl-c>*{display:block;width:100%;height:100%;object-fit:cover}
.dvl-was{inset:auto auto 14px 14px!important;padding:5px 12px;border-radius:12px;background:#111113;color:#fff;font-weight:600}
.dvl-m{display:flex;justify-content:safe center;gap:12px;margin:18px -4px 0;padding:4px;overflow-x:auto;scrollbar-width:none}.dvl-m::-webkit-scrollbar{display:none}
.dvl-m button{position:relative;flex:none;width:58px;height:58px;border:0;border-radius:50%;background:none;padding:0;display:grid;place-items:center;cursor:pointer;font-size:17px!important;font-weight:650!important;font-variant-numeric:tabular-nums;transition:transform .25s cubic-bezier(.3,1.6,.4,1)}.dvl-m button>svg:first-child{position:absolute;inset:0;transform:rotate(-90deg)}.dvl-m button[aria-checked="true"]{transform:scale(1.1);color:color-mix(in srgb,var(--dvl-a) 80%,var(--dvl-i))}
.dvl-n{text-align:center;margin:12px 0 0;font-weight:600;font-size:17px}
.dvl-r{position:relative;height:64px;margin-top:4px;overflow:hidden;cursor:ew-resize;touch-action:pan-y;user-select:none;-webkit-user-select:none;border-radius:12px;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}.dvl-r svg{position:absolute;left:50%;top:12px;overflow:visible}.dvl-r>i{position:absolute;left:50%;top:6px;width:4px;height:40px;margin-left:-2px;border-radius:2px;background:var(--dvl-a)}
.dvl-f{display:flex;justify-content:center;min-height:44px}.dvl-f button{height:44px;padding:0 18px;border:0;border-radius:22px;background:color-mix(in srgb,var(--dvl-i) 8%,var(--dvl-p));font-weight:600!important;cursor:pointer}
@media (prefers-reduced-motion:reduce){.dvl,.dvl *{transition:none!important;animation:none!important}}
`;

const PX = 4;
const ICON: Record<Tune, ReactNode> = {
  light: <><circle cx="12" cy="12" r="4.500" fill="currentColor" stroke="none" /><path d="M12 1.800v2.700M12 19.500v2.700M1.800 12h2.700M19.500 12h2.700M4.800 4.800l1.900 1.900M17.300 17.300l1.900 1.900M4.800 19.200l1.900-1.900M17.300 6.700l1.900-1.900" /></>,
  contrast: <><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" /></>,
  colour: <><circle cx="12" cy="8.500" r="5.500" /><circle cx="8.300" cy="15" r="5.500" /><circle cx="15.700" cy="15" r="5.500" /></>,
  warmth: <><path d="M9 13.500V5a3 3 0 0 1 6 0v8.500a5 5 0 1 1-6 0z" /><path d="M12 9v8" /><circle cx="12" cy="17.500" r="1.500" fill="currentColor" /></>,
  edges: <><rect x="2.500" y="5" width="19" height="14" rx="3" fill="currentColor" stroke="none" /><ellipse cx="12" cy="12" rx="6.500" ry="4.500" fill="var(--dvl-p)" stroke="none" /></>,
};

export function Develop({ children, value, onChange, tunes = ["light", "contrast", "colour", "warmth", "edges"], names = { light: "Light", contrast: "Contrast", colour: "Colour", warmth: "Warmth", edges: "Edges" }, ratio = 4 / 3, ink = "#111113", paper = "#ffffff", accent = "#d98200", className, style }: DevelopProps) {
  const [on, setOn] = useState<Tune>(tunes[0]!);
  const [was, setWas] = useState(false);
  const hand = useRef<{ x: number; v: number } | null>(null);
  const v = (t: Tune) => value[t] ?? 0, now = v(on), dirty = tunes.some((t) => v(t));
  const set = (n: number) => { const to = Math.max(-100, Math.min(100, Math.round(n))); if (to !== now) onChange({ ...value, [on]: to }); };
  // Near zero the ruler holds on a little, so you always find back.
  const move = (e: PointerEvent) => { const h = hand.current; if (!h) return; const raw = h.v - (e.clientX - h.x) / PX; set(Math.abs(raw) < 3 ? 0 : raw); };
  const keys = (e: KeyboardEvent) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (e.key === "Home") { e.preventDefault(); return set(0); } if (!d) return; e.preventDefault(); set(now + d * (e.shiftKey ? 10 : 1)); };
  const k = (t: Tune) => (was ? 0 : v(t) / 100), warm = k("warmth"), edge = k("edges");
  return (
    <div className={`dvl${className ? ` ${className}` : ""}`} style={{ "--dvl-i": ink, "--dvl-p": paper, "--dvl-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-develop" precedence="default">{CSS}</style>
      <div className="dvl-v" style={{ aspectRatio: String(ratio) }} onPointerDown={(e) => { if (!e.button) setWas(true); }} onPointerUp={() => setWas(false)} onPointerLeave={() => setWas(false)} onPointerCancel={() => setWas(false)} onContextMenu={(e) => e.preventDefault()}>
        <div className="dvl-c" style={{ filter: `brightness(${(1 + k("light") * (k("light") > 0 ? 0.7 : 0.6)).toFixed(3)}) contrast(${(1 + k("contrast") * 0.6).toFixed(3)}) saturate(${(k("colour") > 0 ? 1 + k("colour") * 1.2 : 1 + k("colour")).toFixed(3)})` }}>{children}</div>
        <div style={{ mixBlendMode: "soft-light", background: warm > 0 ? "#ff8a00" : "#0068ff", opacity: Math.abs(warm) * 0.85 }} />
        <div style={{ background: `radial-gradient(ellipse at center,transparent 42%,${edge > 0 ? "#000" : "#fff"} 118%)`, opacity: Math.abs(edge) }} />
        {was && dirty ? <div className="dvl-was">Before</div> : null}
      </div>
      <div className="dvl-m" role="radiogroup" aria-label="What to change" onKeyDown={(e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const n = (tunes.indexOf(on) + s + tunes.length) % tunes.length; setOn(tunes[n]!); (e.currentTarget.children[n] as HTMLElement).focus(); }}>
        {tunes.map((t) => <button key={t} type="button" role="radio" aria-checked={t === on} aria-label={`${names[t]}, ${v(t)}`} tabIndex={t === on ? 0 : -1} onClick={() => setOn(t)}><svg viewBox="0 0 58 58" fill="none" aria-hidden><circle cx="29" cy="29" r="26.500" stroke="color-mix(in srgb,var(--dvl-i) 16%,var(--dvl-p))" strokeWidth="3.500" /><circle cx="29" cy="29" r="26.500" stroke={v(t) < 0 ? ink : accent} strokeWidth="3.500" strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 - Math.abs(v(t))} strokeOpacity={v(t) ? 1 : 0} transform={v(t) < 0 ? "matrix(1 0 0 -1 0 58)" : undefined} /></svg>{v(t) && t === on ? v(t) : <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" aria-hidden>{ICON[t]}</svg>}</button>)}
      </div>
      <p className="dvl-n">{names[on]}</p>
      <div className="dvl-r" role="slider" tabIndex={0} aria-label={names[on]} aria-valuemin={-100} aria-valuemax={100} aria-valuenow={now} onKeyDown={keys} onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); hand.current = { x: e.clientX, v: now }; }} onPointerMove={move} onPointerUp={() => { hand.current = null; }} onPointerCancel={() => { hand.current = null; }} onDoubleClick={() => set(0)}>
        <svg width="1" height="40" aria-hidden><g style={{ transform: `translateX(${-now * PX}px)` }}><path d={Array.from({ length: 41 }, (_, i) => `M${(i - 20) * 5 * PX} ${i % 5 ? 8 : 2}V28`).join("")} stroke={ink} strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" /><circle cx="0" cy="38" r="3" fill={ink} /></g></svg><i />
      </div>
      <div className="dvl-f">{dirty ? <button type="button" onClick={() => onChange({})}>Undo all</button> : null}</div>
    </div>
  );
}
