"use client";

/**
 * Equalizer: draw the sound. Pull one point, or run over all of them in a single stroke, and the line bends to your hand.
 *
 * The idea comes from the equalizer in Spotify. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type EqualizerProps = {
  /** Names of the bands, from low to high. */
  bands?: string[];
  /** One number for each band, from -12 to 12. */
  value: number[];
  onChange: (v: number[]) => void;
  presets?: { name: string; value: number[] }[];
  /** Whether it is on. Leave it out and there is no switch. */
  on?: boolean;
  onToggle?: (on: boolean) => void;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.eqz{box-sizing:border-box;width:100%;color:var(--eqz-i);background:var(--eqz-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.eqz *{box-sizing:border-box}
.eqz p,.eqz ul,.eqz ol{margin:0;padding:0;list-style:none}
:where(.eqz) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.eqz :focus-visible{outline:3px solid var(--eqz-i);outline-offset:2px}
.eqz-top{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px;margin-bottom:8px}.eqz-top b{font-size:23px;letter-spacing:-.035em;font-weight:650}
.eqz-sw{position:relative;width:64px;height:44px;border:0;padding:0;background:none;cursor:pointer}.eqz-sw::before{content:"";position:absolute;inset:5px 2px;border-radius:17px;background:color-mix(in srgb,var(--eqz-i) 24%,var(--eqz-p));transition:background-color .25s}.eqz-sw::after{content:"";position:absolute;left:6px;top:9px;width:26px;height:26px;border-radius:50%;background:#fff;transition:transform .3s cubic-bezier(.3,1.4,.4,1)}.eqz-sw[aria-checked="true"]::before{background:var(--eqz-a)}.eqz-sw[aria-checked="true"]::after{transform:translateX(26px)}
.eqz-g{position:relative;height:250px;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-user-select:none;transition:opacity .3s,filter .3s}.eqz-g[data-off]{opacity:.45;filter:grayscale(1)}.eqz-g>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.eqz-b{position:absolute;top:0;bottom:0;width:48px;margin-left:-24px;border-radius:14px;touch-action:none}.eqz-b::before{content:"";position:absolute;left:50%;top:14px;bottom:14px;width:2px;margin-left:-1px;border-radius:1px;background:color-mix(in srgb,var(--eqz-i) 14%,transparent)}
.eqz-b i{position:absolute;left:50%;width:22px;height:22px;margin:-11px;border-radius:50%;background:var(--eqz-p);border:5px solid var(--eqz-a);transition:scale .2s cubic-bezier(.3,1.7,.4,1)}.eqz-b[data-on] i{scale:1.35}
.eqz-b b{position:absolute;left:50%;translate:-50% -46px;padding:3px 9px;border-radius:9px;background:var(--eqz-i);color:var(--eqz-p);font-size:15px;font-weight:650;white-space:nowrap;font-variant-numeric:tabular-nums;pointer-events:none;z-index:2}
.eqz-ax{position:relative;height:24px;font-size:15px}.eqz-ax span{position:absolute;translate:-50% 0;white-space:nowrap;opacity:.78}
.eqz-set{display:flex;gap:8px;margin-top:18px;overflow-x:auto;scrollbar-width:none;padding:3px;margin-inline:-3px}.eqz-set::-webkit-scrollbar{display:none}.eqz-set button{flex:none;height:44px;padding:0 17px;border:0;border-radius:22px;background:color-mix(in srgb,var(--eqz-i) 8%,var(--eqz-p));font-weight:600;cursor:pointer;transition:background-color .2s,color .2s}.eqz-set button[aria-pressed="true"]{background:var(--eqz-i);color:var(--eqz-p)}
@media (prefers-reduced-motion:reduce){.eqz,.eqz *{transition:none!important;animation:none!important}}
`;

const MAX = 12, H = 250, PAD = 24;
const SOUNDS = [{ name: "Flat", value: [0, 0, 0, 0, 0, 0] }, { name: "More bass", value: [8, 6, 2, 0, 0, 0] }, { name: "Voices", value: [-5, -2, 3, 6, 4, 0] }, { name: "Bright", value: [-2, -1, 0, 2, 5, 8] }, { name: "Late night", value: [5, 3, -2, -2, 1, 3] }, { name: "Small speaker", value: [9, 4, -1, 1, 3, 2] }];
const top = (v: number) => PAD + ((MAX - v) / (2 * MAX)) * (H - 2 * PAD);

export function Equalizer({ bands = ["60", "150", "400", "1k", "2.4k", "15k"], value, onChange, presets = SOUNDS, on, onToggle, label = "Equalizer", ink = "#111113", paper = "#ffffff", accent = "#0b8f4d", className, style }: EqualizerProps) {
  const box = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const now = useRef(value);
  const [see, setSee] = useState(value);
  const [held, setHeld] = useState<number | null>(null);
  const draw = useRef<{ last: number; y: number } | null>(null);
  const n = bands.length, at = (i: number) => ((i + 0.5) / n) * 100;
  const live = on !== false;
  const key = (live ? value : value.map(() => 0)).join();
  useEffect(() => {
    // Every point hangs on a small spring, so the line wobbles into place.
    const to = key.split(",").map(Number), v = to.map(() => 0);
    cancelAnimationFrame(raf.current);
    const calm = !!draw.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.032, last ? (t - last) / 1000 : 0.016);
      last = t;
      let busy = false;
      const p = calm ? to : to.map((goal, i) => { const x = now.current[i] ?? 0; v[i]! += ((goal - x) * 300 - v[i]! * 24) * dt; const y = x + v[i]! * dt; if (Math.abs(goal - y) > 0.02 || Math.abs(v[i]!) > 0.1) busy = true; return y; });
      now.current = busy ? p : to;
      setSee(now.current);
      if (busy) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [key]);
  const read = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { i: Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n))), v: Math.max(-MAX, Math.min(MAX, Math.round((MAX - ((e.clientY - r.top - PAD) / (H - 2 * PAD)) * 2 * MAX) * 2) / 2)) }; };
  const paint = (e: PointerEvent) => {
    const { i, v } = read(e), d = draw.current!;
    // A fast stroke skips bands, so fill in the ones between.
    const next = [...value], from = d.last, steps = Math.abs(i - from);
    for (let k = 1; k <= steps; k++) next[from + Math.sign(i - from) * k] = Math.round((d.y + ((v - d.y) * k) / steps) * 2) / 2;
    next[i] = v;
    d.last = i; d.y = v;
    setHeld(i);
    if (next.some((x, k) => x !== value[k])) onChange(next);
  };
  const pts = see.map((v, i) => [at(i), top(v)] as const), all = [[0, pts[0]![1]], ...pts, [100, pts.at(-1)![1]]] as (readonly [number, number])[];
  // A curve through all points that never swings past them.
  const slope = all.map((p, i) => { const a = all[i - 1], b = all[i + 1]; if (!a || !b) return 0; const l = (p[1] - a[1]) / (p[0] - a[0]), r = (b[1] - p[1]) / (b[0] - p[0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); });
  const line = all.map((p, i) => { if (!i) return `M${p[0]} ${p[1].toFixed(2)}`; const a = all[i - 1]!, w = (p[0] - a[0]) / 3; return `C${(a[0] + w).toFixed(2)} ${(a[1] + slope[i - 1]! * w).toFixed(2)} ${(p[0] - w).toFixed(2)} ${(p[1] - slope[i]! * w).toFixed(2)} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`; }).join("");
  const say = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)} dB`;
  const stop = () => { draw.current = null; setHeld(null); };
  return (
    <div className={`eqz${className ? ` ${className}` : ""}`} style={{ "--eqz-i": ink, "--eqz-p": paper, "--eqz-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-equalizer" precedence="default">{CSS}</style>
      <div className="eqz-top"><b>{label}</b>{on === undefined ? null : <button type="button" role="switch" aria-checked={on} aria-label={label} className="eqz-sw" onClick={() => onToggle?.(!on)} />}</div>
      <div ref={box} className="eqz-g" data-off={live ? undefined : ""} inert={!live}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); const r = read(e); draw.current = { last: r.i, y: r.v }; paint(e); }}
        onPointerMove={(e) => draw.current && paint(e)} onPointerUp={stop} onPointerCancel={stop}>
        <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden>
          <path d={`M0 ${H / 2}H100`} stroke={ink} strokeOpacity=".22" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeDasharray="2 6" strokeLinecap="round" />
          <path d={`${line}V${H}H0z`} fill={accent} opacity=".17" /><path d={line} fill="none" stroke={accent} strokeWidth="4.500" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        {bands.map((b, i) => (
          <div key={b} className="eqz-b" data-on={held === i ? "" : undefined} role="slider" tabIndex={0} aria-orientation="vertical" aria-label={/^\d/.test(b) ? `${b} hertz` : b} aria-valuemin={-12} aria-valuemax={12} aria-valuenow={value[i]} aria-valuetext={say(value[i]!)} style={{ left: `${at(i)}%` }}
            onDoubleClick={() => onChange(value.map((v, k) => (k === i ? 0 : v)))}
            onKeyDown={(e: KeyboardEvent) => { const v = value[i]!, to = { ArrowUp: v + 1, ArrowDown: v - 1, PageUp: v + 4, PageDown: v - 4, Home: -MAX, End: MAX, "0": 0 }[e.key]; if (to === undefined) return; e.preventDefault(); onChange(value.map((x, k) => (k === i ? Math.max(-MAX, Math.min(MAX, to)) : x))); }}>
            <i style={{ top: top(see[i] ?? 0) }} />{held === i ? <b style={{ top: Math.max(48, top(see[i] ?? 0)) }}>{say(value[i]!)}</b> : null}
          </div>
        ))}
      </div>
      <div className="eqz-ax" aria-hidden>{bands.map((b, i) => <span key={b} style={{ left: `${at(i)}%` }}>{b}</span>)}</div>
      <div className="eqz-set" role="group" aria-label="Sounds">{presets.map((p) => <button key={p.name} type="button" aria-pressed={p.value.join() === value.join()} onClick={() => { onChange(p.value); if (!live) onToggle?.(true); }}>{p.name}</button>)}</div>
    </div>
  );
}
