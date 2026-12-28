"use client";

/**
 * Gradient: an editor for colour gradients. Press the bar to add a colour, pull it along, or pull it off to throw it away, and turn the arrow on the picture.
 *
 * The idea comes from Figma. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type GradientStop = { /** Where it stands, from 0 to 100. */ at: number; /** A colour like #ff5400. */ color: string };
export type GradientValue = { /** Degrees, as in CSS. 90 runs from left to right. */ angle: number; stops: GradientStop[] };

export type GradientProps = {
  value: GradientValue;
  onChange: (v: GradientValue) => void;
  /** Height of the picture. */
  height?: number;
  words?: { copy: string; copied: string };
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.grd{box-sizing:border-box;width:100%;color:var(--grd-i);background:var(--grd-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.grd *{box-sizing:border-box}
.grd p,.grd ul,.grd ol{margin:0;padding:0;list-style:none}
:where(.grd) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.grd :focus-visible{outline:3px solid var(--grd-i);outline-offset:2px}
.grd{user-select:none;-webkit-user-select:none}.grd-v{position:relative;border-radius:24px;overflow:hidden;touch-action:none;cursor:crosshair}.grd-v svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.grd-k{position:absolute;width:44px;height:44px;margin:-22px;border:0;padding:0;background:none;cursor:grab;border-radius:50%;touch-action:none}.grd-k::before{content:"";position:absolute;inset:11px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px #0002,0 2px 8px #0005;transition:inset .2s}.grd-k:hover::before,.grd-k:active::before{inset:8px}.grd-k:active{cursor:grabbing}.grd-g{position:absolute;left:14px;top:14px;padding:4px 11px;border-radius:12px;background:#111113;color:#fff;font-weight:600;font-variant-numeric:tabular-nums}
.grd-b{position:relative;height:40px;margin:46px 14px 0;touch-action:none;cursor:copy}.grd-b::before{content:"";position:absolute;inset:0 -14px;border-radius:14px;background:var(--grd-bar);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--grd-i) 12%,transparent)}
.grd-s{position:absolute;top:-38px;width:44px;height:52px;margin-left:-22px;padding:0;border:0;background:none;cursor:grab;touch-action:none;transition:transform .2s cubic-bezier(.3,1.4,.4,1),opacity .2s}.grd-s svg{display:block;margin:4px auto 0;filter:drop-shadow(0 1px 3px #0004)}.grd-s[aria-pressed="true"]{z-index:2;transform:scale(1.140)}.grd-s[data-off]{cursor:grabbing;transition:opacity .2s;opacity:.55}
.grd-e{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:20px}
.grd-q{position:relative;height:150px;border-radius:18px;touch-action:none;cursor:crosshair;background:linear-gradient(transparent,#000),linear-gradient(90deg,#fff,var(--grd-hue))}.grd-h{position:relative;height:28px;border-radius:14px;touch-action:none;cursor:ew-resize;background:linear-gradient(90deg,red,#ff0 16.700%,#0f0 33.300%,#0ff 50%,#00f 66.700%,#f0f 83.300%,red);background-clip:content-box;background-color:red;padding:0 14px}
.grd-d{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;border:3.500px solid #fff;box-shadow:0 0 0 1px #0003,0 2px 6px #0005;pointer-events:none}
.grd-o{display:flex;gap:10px;align-items:center}.grd-o input{flex:1;min-width:0;height:48px;padding:0 16px;border:0;border-radius:16px;background:color-mix(in srgb,var(--grd-i) 7%,var(--grd-p));color:inherit;font:inherit;font-size:17px;font-weight:600;letter-spacing:.01em;text-transform:uppercase;user-select:text;-webkit-user-select:text}.grd-o button{height:48px;padding:0 20px;border:0;border-radius:16px;background:var(--grd-i);color:var(--grd-p);font-weight:600;cursor:pointer;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.grd,.grd *{transition:none!important;animation:none!important}}
`;

type HSV = [number, number, number];
const rgb = (h: string) => { const s = h.replace("#", ""), f = s.length === 3 ? [...s].map((c) => c + c).join("") : s; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) || 0); };
const hex = (c: number[]) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
const toHsv = (h: string): HSV => { const [r, g, b] = rgb(h).map((v) => v / 255) as HSV, m = Math.max(r, g, b), d = m - Math.min(r, g, b); const t = !d ? 0 : m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4; return [t * 60, m ? d / m : 0, m]; };
const fromHsv = ([h, s, v]: HSV) => hex([5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255; }));
const sorted = (s: GradientStop[]) => [...s].sort((a, b) => a.at - b.at);
const list = (s: GradientStop[]) => sorted(s).map((x) => `${x.color} ${Math.round(x.at)}%`).join(", ");
const mix = (s: GradientStop[], at: number) => { const l = sorted(s), j = l.findIndex((x) => x.at >= at); if (j < 0) return l.at(-1)!.color; if (!j) return l[0]!.color; const a = l[j - 1]!, b = l[j]!, f = (at - a.at) / Math.max(0.001, b.at - a.at), [p, q] = [rgb(a.color), rgb(b.color)]; return hex(p.map((v, i) => v + (q[i]! - v) * f)); };
const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/** The gradient as a line of CSS. */
export const gradientCss = (v: GradientValue) => `linear-gradient(${Math.round(v.angle)}deg, ${list(v.stops)})`;

export function Gradient({ value, onChange, height = 260, words = { copy: "Copy CSS", copied: "Copied" }, ink = "#111113", paper = "#ffffff", className, style }: GradientProps) {
  const bar = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const [off, setOff] = useState<{ y: number; stop: GradientStop } | null>(null);
  const [turning, setTurning] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [w, setW] = useState(560);
  useEffect(() => { const o = new ResizeObserver(([e]) => setW(e!.contentRect.width)); o.observe(view.current!); return () => o.disconnect(); }, []);
  const hand = useRef<{ i: number; y: number; x: number; at: number; all: GradientStop[] } | null>(null);
  const { stops, angle } = value, now = stops[Math.min(on, stops.length - 1)]!;
  // Grey has no hue of its own, so the last one is kept.
  const [kept, setKept] = useState<{ color: string; hsv: HSV }>({ color: now.color, hsv: toHsv(now.color) });
  const hsv: HSV = kept.color === now.color ? kept.hsv : toHsv(now.color);
  const setStops = (s: GradientStop[]) => onChange({ ...value, stops: s });
  const paint = (c: HSV) => { const color = fromHsv(c); setKept({ color, hsv: c }); setStops(stops.map((s) => (s === now ? { ...s, color } : s))); };
  const remove = (i: number) => { if (stops.length < 3) return; setStops(stops.filter((_, k) => k !== i)); setOn(Math.max(0, i - 1)); };
  const where = (x: number) => { const r = bar.current!.getBoundingClientRect(); return clamp(((x - r.left) / r.width) * 100); };
  const grab = (e: PointerEvent, i: number, all: GradientStop[]) => { bar.current!.setPointerCapture(e.pointerId); hand.current = { i, x: e.clientX, y: e.clientY, at: all[i]!.at, all }; setOn(i); setTyped(null); };
  const add = (e: PointerEvent) => { if (e.button) return; const at = where(e.clientX), all = [...stops, { at, color: mix(stops, at) }]; setStops(all); grab(e, all.length - 1, all); };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    const gone = h.all.length > 2 && Math.abs(e.clientY - h.y) > 54, at = Math.round(clamp(h.at + ((e.clientX - h.x) / bar.current!.clientWidth) * 100) * 10) / 10;
    setOff(gone ? { y: e.clientY - h.y, stop: { ...h.all[h.i]!, at } } : null);
    setStops(gone ? h.all.filter((_, k) => k !== h.i) : h.all.map((s, k) => (k === h.i ? { ...s, at } : s)));
  };
  const up = () => { if (hand.current && off !== null) setOn(Math.max(0, hand.current.i - 1)); hand.current = null; setOff(null); };
  const keys = (e: KeyboardEvent, i: number) => {
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); return remove(i); }
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (d) { e.preventDefault(); setStops(stops.map((s, k) => (k === i ? { ...s, at: clamp(Math.round(s.at) + d * (e.shiftKey ? 10 : 1)) } : s))); }
  };
  // The line on the picture is as long as the real one in CSS would be, but stays inside.
  const rad = ((angle - 90) * Math.PI) / 180, dx = Math.cos(rad), dy = Math.sin(rad), R = Math.min((w / 2 - 34) / Math.max(0.001, Math.abs(dx)), (height / 2 - 34) / Math.max(0.001, Math.abs(dy))), cx = w / 2, cy = height / 2, n1 = (v: number) => +v.toFixed(1);
  const turn = (x: number, y: number, flip = 0) => { const r = view.current!.getBoundingClientRect(); let a = (Math.atan2(y - r.top - cy, x - r.left - cx) * 180) / Math.PI + 90 + flip; a = ((a % 360) + 360) % 360; const near = Math.round(a / 45) * 45; onChange({ ...value, angle: Math.round(Math.abs(a - near) < 4 ? near % 360 : a) }); };
  const knob = (s: number) => <button type="button" className="grd-k" aria-label={s > 0 ? `Angle, ${Math.round(angle)} degrees` : "Other end of the angle"} style={{ left: n1(cx + dx * R * s), top: n1(cy + dy * R * s) }}
    onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setTurning(true); }} onPointerMove={(e) => { if (turning) turn(e.clientX, e.clientY, s > 0 ? 0 : 180); }} onPointerUp={() => setTurning(false)} onPointerCancel={() => setTurning(false)}
    onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); onChange({ ...value, angle: (angle + d * (e.shiftKey ? 15 : 1) + 360) % 360 }); } }} />;
  const pad = (el: HTMLElement, x: number, y: number) => { const r = el.getBoundingClientRect(); paint([hsv[0], clamp((x - r.left) / r.width, 0, 1), 1 - clamp((y - r.top) / r.height, 0, 1)]); };
  const hue = (el: HTMLElement, x: number) => { const r = el.getBoundingClientRect(); paint([clamp((x - r.left - 14) / (r.width - 28), 0, 0.9999) * 360, hsv[1], hsv[2]]); };
  const drag = (f: (el: HTMLElement, x: number, y: number) => void) => ({ onPointerDown: (e: PointerEvent<HTMLElement>) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setTyped(null); f(e.currentTarget, e.clientX, e.clientY); }, onPointerMove: (e: PointerEvent<HTMLElement>) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) f(e.currentTarget, e.clientX, e.clientY); } });
  const pin = (c: string) => <svg width="30" height="38" viewBox="0 0 30 38" aria-hidden><path d="M8 1h14a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7h-2.500L15 35.500 10.500 29H8a7 7 0 0 1-7-7V8a7 7 0 0 1 7-7z" fill="#fff" /><rect x="5" y="5" width="20" height="20" rx="4.500" fill={c} stroke="#0002" /></svg>;
  const pure = fromHsv([hsv[0], 1, 1]);
  return (
    <div className={`grd${className ? ` ${className}` : ""}`} style={{ "--grd-i": ink, "--grd-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-gradient" precedence="default">{CSS}</style>
      <div ref={view} className="grd-v" style={{ height, background: gradientCss(value) }} onPointerDown={(e) => { if (e.button || e.target !== e.currentTarget) return; e.currentTarget.setPointerCapture(e.pointerId); setTurning(true); turn(e.clientX, e.clientY); }} onPointerMove={(e) => { if (turning && e.target === e.currentTarget) turn(e.clientX, e.clientY); }} onPointerUp={() => setTurning(false)} onPointerCancel={() => setTurning(false)}>
        <svg aria-hidden><path d={`M${n1(cx - dx * R)} ${n1(cy - dy * R)}L${n1(cx + dx * R)} ${n1(cy + dy * R)}`} stroke="#0003" strokeWidth="5" /><path d={`M${n1(cx - dx * R)} ${n1(cy - dy * R)}L${n1(cx + dx * R)} ${n1(cy + dy * R)}`} stroke="#fff" strokeWidth="2.500" />{sorted(stops).map((s, i) => <circle key={i} cx={n1(cx + dx * R * (s.at / 50 - 1))} cy={n1(cy + dy * R * (s.at / 50 - 1))} r="6" fill={s.color} stroke="#fff" strokeWidth="2.500" />)}</svg>
        {knob(-1)}{knob(1)}{turning ? <div className="grd-g">{Math.round(angle)}°</div> : null}
      </div>
      <div ref={bar} className="grd-b" style={{ "--grd-bar": `linear-gradient(90deg, ${list(stops)})` } as CSSProperties} onPointerDown={add} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {stops.map((s, i) => <button key={i} type="button" className="grd-s" aria-pressed={i === on && off === null} aria-label={`Colour ${s.color} at ${Math.round(s.at)} percent`} style={{ left: `${s.at}%` }} onPointerDown={(e) => { e.stopPropagation(); if (!e.button) grab(e, i, stops); }} onKeyDown={(e) => keys(e, i)} onFocus={() => setOn(i)} onDoubleClick={() => remove(i)}>{pin(s.color)}</button>)}
        {off ? <div className="grd-s" data-off="" style={{ left: `${off.stop.at}%`, transform: `translateY(${off.y}px)` }}>{pin(off.stop.color)}</div> : null}
      </div>
      <div className="grd-e">
        <div className="grd-q" style={{ "--grd-hue": pure } as CSSProperties} role="slider" tabIndex={0} aria-label="Strength and brightness" aria-valuenow={Math.round(hsv[1] * 100)} aria-valuetext={`Strength ${Math.round(hsv[1] * 100)}, brightness ${Math.round(hsv[2] * 100)}`} {...drag(pad)} onKeyDown={(e) => { const d = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); paint([hsv[0], clamp(hsv[1] + d[0]! * 0.02, 0, 1), clamp(hsv[2] + d[1]! * 0.02, 0, 1)]); } }}><i className="grd-d" style={{ left: `clamp(13px,${(hsv[1] * 100).toFixed(1)}%,calc(100% - 13px))`, top: `clamp(13px,${((1 - hsv[2]) * 100).toFixed(1)}%,calc(100% - 13px))`, background: now.color }} /></div>
        <div className="grd-h" role="slider" tabIndex={0} aria-label="Hue" aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(hsv[0])} {...drag(hue)} onKeyDown={(e) => { const d = { ArrowRight: 3, ArrowUp: 3, ArrowLeft: -3, ArrowDown: -3 }[e.key]; if (d) { e.preventDefault(); paint([(hsv[0] + d + 360) % 360, hsv[1], hsv[2]]); } }}><i className="grd-d" style={{ left: `calc(14px + (100% - 28px)*${(hsv[0] / 360).toFixed(4)})`, top: "50%", background: pure }} /></div>
        <div className="grd-o"><input aria-label="Colour" spellCheck={false} maxLength={7} value={typed ?? now.color} onChange={(e) => { const t = e.target.value; setTyped(t); if (/^#?([\da-f]{3}|[\da-f]{6})$/i.test(t)) paint(toHsv(t)); }} onBlur={() => setTyped(null)} /><button type="button" onClick={() => { navigator.clipboard?.writeText(`background: ${gradientCss(value)};`).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }, () => {}); }}><span aria-live="polite">{copied ? words.copied : words.copy}</span></button></div>
      </div>
    </div>
  );
}
