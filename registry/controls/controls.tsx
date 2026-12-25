"use client";

/**
 * Controls: switches and tall sliders you push with a thumb. Push past the end and they stretch.
 *
 * The idea comes from Control Center on the iPhone. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type ControlSwitch = { id: string; label: string; icon: ReactNode; color: string };
export type ControlSlider = { id: string; label: string; /** Drawn for how far it is, from 0 to 1. */ icon: "light" | "sound" | ((v: number) => ReactNode) };

export type ControlsProps = {
  switches: ControlSwitch[];
  sliders: ControlSlider[];
  /** What is on: true or false for a switch, 0 to 1 for a slider. */
  value: Record<string, boolean | number>;
  onChange: (v: Record<string, boolean | number>) => void;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ctl{box-sizing:border-box;width:100%;color:var(--ctl-i);background:var(--ctl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.ctl *{box-sizing:border-box}
.ctl p,.ctl ul,.ctl ol{margin:0;padding:0;list-style:none}
:where(.ctl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.ctl :focus-visible{outline:3px solid var(--ctl-i);outline-offset:2px}
.ctl-all{display:flex;gap:clamp(8px,2.6vw,14px);justify-content:center;width:100%;max-width:440px;margin:0 auto;user-select:none;-webkit-user-select:none}
.ctl-pad{flex:2.1 1 0;min-width:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;place-items:center;padding:14px 8px;border-radius:34px;background:color-mix(in srgb,var(--ctl-i) 8%,var(--ctl-p));height:206px}
.ctl-pad button{width:76px;max-width:100%;height:84px;padding:0;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:14px;font-weight:600;cursor:pointer;border-radius:20px}
.ctl-pad button>span{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:color-mix(in srgb,var(--ctl-i) 13%,var(--ctl-p));transition:background-color .2s,color .2s,transform .4s cubic-bezier(.3,1.8,.4,1)}.ctl-pad button:active>span{transform:scale(.88);transition-duration:.2s,.2s,.12s}
.ctl-pad button[aria-checked="true"]>span{background:var(--c);color:#fff}
.ctl-pad svg{width:26px;height:26px}
.ctl-s{position:relative;flex:1 1 0;max-width:92px;min-width:58px;box-shadow:0 0 0 1px color-mix(in srgb,var(--ctl-i) 14%,transparent);height:206px;border-radius:30px;overflow:hidden;background:#3a3a40;color:#fff;cursor:grab;touch-action:none;transition:transform .55s cubic-bezier(.25,1.9,.4,1)}.ctl-s[data-drag]{transition:none;cursor:grabbing}
.ctl-s>div{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;padding-bottom:22px}.ctl-s svg{width:34px;height:34px;transform:scale(var(--ux),var(--uy))}
.ctl-s>div+div{background:#fff;color:#111113;clip-path:inset(calc(100% - var(--v)*100%) 0 0);transition:clip-path .3s cubic-bezier(.3,.9,.3,1)}.ctl-s[data-drag]>div+div{transition:none}
@media (prefers-reduced-motion:reduce){.ctl,.ctl *{transition:none!important;animation:none!important}}
`;

const LIGHT = (v: number) => (
  <svg viewBox="0 0 34 34" fill="currentColor" aria-hidden><circle cx="17" cy="17" r={5 + v * 2} />{Array.from({ length: 8 }, (_, i) => <line key={i} x1="17" x2="17" y1={6.5 - v * 1.5} y2={(6 - v * 4.5).toFixed(2)} stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" transform={`rotate(${i * 45} 17 17)`} />)}</svg>
);
const SOUND = (v: number) => (
  <svg viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><path d="M4 13.500h4.500L15 8v18l-6.500-5.500H4z" fill="currentColor" strokeLinejoin="round" />{["M19.500 13.200a5.500 5.500 0 0 1 0 7.600", "M23.200 9.800a10.300 10.300 0 0 1 0 14.400", "M26.900 6.400a15 15 0 0 1 0 21.200"].map((d, i) => <path key={d} d={d} opacity={Math.max(0, Math.min(1, v * 3.2 - i + 0.15)).toFixed(2)} />)}{v === 0 ? <path d="M21 13.500l7 7M28 13.500l-7 7" /> : null}</svg>
);
function Tall({ it, v, onSet }: { it: ControlSlider; v: number; onSet: (v: number) => void }) {
  const hand = useRef<{ y: number; v: number; h: number } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const o = over ?? 0;
  const sy = 1 + Math.abs(o) * 0.16;
  const sx = 1 - Math.abs(o) * 0.07;
  const icon = (it.icon === "light" ? LIGHT : it.icon === "sound" ? SOUND : it.icon)(v);
  const end = () => { hand.current = null; setOver(null); };
  return (
    <div
      className="ctl-s" role="slider" tabIndex={0} aria-orientation="vertical" aria-label={it.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-valuetext={`${Math.round(v * 100)}%`} data-drag={over !== null ? "" : undefined}
      style={{ "--v": v, "--ux": 1 / sx, "--uy": 1 / sy, transform: `scale(${sx},${sy})`, transformOrigin: o < 0 ? "50% 0" : "50% 100%" } as CSSProperties}
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); hand.current = { y: e.clientY, v, h: e.currentTarget.offsetHeight }; setOver(0); }}
      onPointerMove={(e) => {
        const h = hand.current;
        if (!h) return;
        const to = h.v + (h.y - e.clientY) / h.h;
        const past = to > 1 ? to - 1 : to < 0 ? to : 0;
        setOver(past / (0.6 + Math.abs(past)));
        onSet(Math.max(0, Math.min(1, to)));
      }}
      onPointerUp={end} onPointerCancel={end}
      onKeyDown={(e: KeyboardEvent) => {
        const to = { ArrowUp: v + 0.05, ArrowRight: v + 0.05, ArrowDown: v - 0.05, ArrowLeft: v - 0.05, PageUp: v + 0.2, PageDown: v - 0.2, Home: 0, End: 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        onSet(Math.max(0, Math.min(1, Math.round(to * 100) / 100)));
      }}
    ><div>{icon}</div><div aria-hidden>{icon}</div></div>
  );
}

export function Controls({ switches, sliders, value, onChange, label = "Controls", ink = "#111113", paper = "#ffffff", className, style }: ControlsProps) {
  const set = (id: string, v: boolean | number) => onChange({ ...value, [id]: v });
  return (
    <div role="group" aria-label={label} className={`ctl${className ? ` ${className}` : ""}`} style={{ "--ctl-i": ink, "--ctl-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-controls" precedence="default">{CSS}</style>
      <div className="ctl-all">
        <div className="ctl-pad">{switches.map((s) => <button key={s.id} type="button" role="switch" aria-checked={!!value[s.id]} style={{ "--c": s.color } as CSSProperties} onClick={() => set(s.id, !value[s.id])}><span>{s.icon}</span>{s.label}</button>)}</div>
        {sliders.map((s) => <Tall key={s.id} it={s} v={Number(value[s.id] ?? 0)} onSet={(v) => set(s.id, v)} />)}
      </div>
    </div>
  );
}
