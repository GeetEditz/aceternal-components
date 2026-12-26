"use client";

/**
 * Thermostat: turn the ring to set how warm it should be. It glows while it heats, cools down in blue, and goes calm once it is there.
 *
 * The idea comes from the Nest thermostat. This is an independent version of it.
 */

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type ThermostatProps = {
  /** How warm it should be. */
  value: number;
  onChange: (v: number) => void;
  /** How warm it is. */
  current: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  words?: { heat: string; cool: string; rest: string };
  heat?: string;
  cool?: string;
  /** Colour of the disc once nothing has to happen. */
  rest?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.thm{box-sizing:border-box;position:relative;width:100%;max-width:380px;aspect-ratio:1;border-radius:50%;color:#fff;background:var(--thm-c);font-size:16px;line-height:1.2;letter-spacing:-.01em;transition:background-color .7s;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;container-type:inline-size}.thm:active{cursor:grabbing}
.thm *{box-sizing:border-box}:where(.thm) button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.thm:focus-visible,.thm :focus-visible{outline:3px solid #fff;outline-offset:-7px}
.thm>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.thm line{stroke:#fff;stroke-linecap:round;transition:stroke-opacity .25s}
.thm-mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.thm-mid p{margin:0;font-size:max(16px,5cqw);font-weight:600}
.thm-big{display:flex;font-size:30cqw;line-height:1;font-weight:600;letter-spacing:-.06em;font-variant-numeric:tabular-nums;margin:1cqw 0 0}.thm-big small{font-size:.42em;letter-spacing:-.03em;margin:.13em 0 0 .08em;min-width:.7em}
.thm-keys{position:absolute;left:0;right:0;bottom:7%;display:flex;justify-content:center;gap:12px}.thm-keys button{width:48px;height:48px;border:0;border-radius:50%;background:rgb(255 255 255/.2);display:grid;place-items:center;cursor:pointer;transition:transform .15s}.thm-keys button:active{transform:scale(.9)}
@media (prefers-reduced-motion:reduce){.thm,.thm *{transition:none!important;animation:none!important}}
`;

const N = 91;
const TURN = 270;

export function Thermostat({ value, onChange, current, min = 10, max = 30, step = 0.5, label = "Temperature", words = { heat: "Heating", cool: "Cooling", rest: "Just right" }, heat = "#e8431a", cool = "#1766e0", rest = "#26262b", className, style }: ThermostatProps) {
  const box = useRef<HTMLDivElement>(null);
  const hand = useRef<{ a: number; v: number } | null>(null);
  const live = useRef(value);
  const gap = value - current;
  const mode = Math.abs(gap) < step * 0.75 ? "rest" : gap > 0 ? "heat" : "cool";
  const snap = (v: number) => Math.max(min, Math.min(max, Math.round(v / step) * step));
  const angle = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
  const share = (v: number) => (Math.max(min, Math.min(max, v)) - min) / (max - min);
  const set = (v: number) => { const n = snap(v); if (n !== live.current) { live.current = n; onChange(n); } };
  const whole = Math.floor(value + 1e-6), part = Math.round((value - whole) * 10);
  const lo = Math.min(share(value), share(current)), hi = Math.max(share(value), share(current));
  const cur = ((share(current) * TURN - TURN / 2 - 90) * Math.PI) / 180;
  return (
    <div
      ref={box} className={`thm${className ? ` ${className}` : ""}`} role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${value} degrees, now ${current.toFixed(1)}, ${words[mode]}`}
      style={{ "--thm-c": { heat, cool, rest }[mode], ...style } as CSSProperties}
      onPointerDown={(e) => { if (e.button || (e.target as HTMLElement).closest("button")) return; e.currentTarget.setPointerCapture(e.pointerId); live.current = value; hand.current = { a: angle(e), v: value }; }}
      onPointerMove={(e) => { const h = hand.current; if (!h) return; const a = angle(e); h.v = Math.max(min, Math.min(max, h.v + (((a - h.a + 540) % 360) - 180) * ((max - min) / TURN))); h.a = a; set(h.v); }}
      onPointerUp={() => { hand.current = null; }} onPointerCancel={() => { hand.current = null; }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.target !== e.currentTarget) return;
        const to = { ArrowUp: value + step, ArrowRight: value + step, ArrowDown: value - step, ArrowLeft: value - step, PageUp: value + 2, PageDown: value - 2, Home: min, End: max }[e.key];
        if (to === undefined) return;
        e.preventDefault(); live.current = value; set(to);
      }}
    >
      <style href="aceternal-thermostat" precedence="default">{CSS}</style>
      <svg viewBox="-200 -200 400 400" aria-hidden>
        {Array.from({ length: N }, (_, i) => {
          const t = i / (N - 1), d = (t - share(value)) * (N - 1), bump = Math.exp((-d * d) / 7);
          const on = t >= lo - 0.004 && t <= hi + 0.004;
          return <line key={i} x1="0" x2="0" y1={-178} y2={(-150 - (on ? 0 : 6) + bump * 22).toFixed(2)} strokeWidth={(2.6 + bump * 2.6).toFixed(2)} strokeOpacity={on || bump > 0.5 ? 1 : 0.36} transform={`rotate(${(t * TURN - TURN / 2).toFixed(2)})`} />;
        })}
        {mode !== "rest" ? <text x={(Math.cos(cur) * 128).toFixed(1)} y={(Math.sin(cur) * 128).toFixed(1)} fill="#fff" fontSize="18" fontWeight="650" textAnchor="middle" dominantBaseline="central">{Math.round(current)}</text> : null}
      </svg>
      <div className="thm-mid"><p>{words[mode]}</p><div className="thm-big">{whole}<small>{part || ""}</small></div></div>
      <div className="thm-keys">
        <button type="button" aria-label="Cooler" onClick={() => { live.current = value; set(value - step); }}><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M5 12h14" /></svg></button>
        <button type="button" aria-label="Warmer" onClick={() => { live.current = value; set(value + step); }}><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M5 12h14M12 5v14" /></svg></button>
      </div>
    </div>
  );
}
