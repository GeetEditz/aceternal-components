"use client";

/**
 * Gate: decisions on a line from unsure to sure. Drag the gate: what is above it goes through alone, what is below waits for a person.
 *
 * The idea comes from Confidence Gate by affectUI. This is an independent version of it.
 */

import { useMemo, useRef, useState, type CSSProperties } from "react";

export type Decision = { id: string; label: string; /** How sure, from 0 to 1. */ sure: number; /** Whether it was right in the end. */ right?: boolean };
export type GateProps = {
  decisions: Decision[];
  defaultGate?: number;
  onChange?: (gate: number) => void;
  words?: [string, string, string];
  alarm?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.gat{box-sizing:border-box;width:100%;color:var(--gat-i);background:var(--gat-p);font-size:16px;letter-spacing:-.01em}
.gat button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.gat :focus-visible{outline:3px solid var(--gat-i);outline-offset:2px}
.gat-top{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 20px}.gat-top span{display:grid;font-size:15px;line-height:1.25;align-content:start}.gat-top b{font-size:40px;font-weight:650;letter-spacing:-.05em;line-height:1.05;font-variant-numeric:tabular-nums}
.gat-map{position:relative;touch-action:pan-y;cursor:ew-resize;-webkit-user-select:none;user-select:none;border-radius:16px;overflow:hidden;background:color-mix(in srgb,var(--gat-i) 6%,transparent)}
.gat-map::before{content:"";position:absolute;inset:0 0 0 var(--g);background:color-mix(in srgb,var(--gat-a) 13%,transparent)}
.gat-map>i{position:absolute;width:min(15px,2.9%);aspect-ratio:1;translate:-50% 50%;border-radius:50%;box-sizing:border-box;border:2.5px solid var(--gat-i);background:var(--gat-p);transition:background-color .25s,border-color .25s,scale .4s cubic-bezier(.3,1.7,.5,1)}
.gat-map>i[data-in]{background:var(--gat-a);border-color:var(--gat-a);scale:1.1}.gat-map>i[data-in][data-bad]{background:var(--gat-w);border-color:var(--gat-w)}
.gat-bar{position:absolute;top:0;bottom:0;left:var(--g);width:5px;translate:-50%;background:var(--gat-i)}
.gat-bar::after{content:"";position:absolute;left:50%;top:50%;width:26px;height:46px;translate:-50% -50%;border-radius:13px;background:var(--gat-i)}
.gat-map input{position:absolute;inset:0;opacity:0;pointer-events:none}.gat-map:has(:focus-visible){outline:3px solid var(--gat-i);outline-offset:3px}
.gat-x{display:flex;justify-content:space-between;margin:10px 0 0;font-size:15px}
@media (prefers-reduced-motion:reduce){.gat,.gat *{transition:none!important;animation:none!important}}
`;

export function Gate({ decisions, defaultGate = 0.7, onChange, words = ["go through alone", "wait for a person", "of those alone were wrong"], alarm = "#ff4b2b", label = "How sure it has to be", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: GateProps) {
  const [gate, setGate] = useState(defaultGate);
  const map = useRef<HTMLDivElement>(null);
  const spots = useMemo(() => {
    // Dots of about the same value pile up.
    const high: number[] = [];
    return [...decisions].sort((a, b) => a.sure - b.sure).map((d) => {
      const c = Math.min(29, Math.floor(d.sure * 30));
      high[c] = (high[c] ?? 0) + 1;
      return { ...d, x: ((c + 0.5) / 30) * 100, y: high[c]! };
    });
  }, [decisions]);
  const tall = Math.max(...spots.map((s) => s.y)) * 20 + 40;
  const alone = decisions.filter((d) => d.sure >= gate);
  const set = (v: number) => {
    const n = Math.round(Math.max(0, Math.min(1, v)) * 100) / 100;
    setGate(n);
    onChange?.(n);
  };
  const drag = (x: number) => {
    const r = map.current!.getBoundingClientRect();
    set((x - r.left) / r.width);
  };
  return (
    <section className={`gat${className ? ` ${className}` : ""}`} style={{ "--gat-i": ink, "--gat-p": paper, "--gat-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-gate" precedence="default">{CSS}</style>
      <p className="gat-top"><span><b>{alone.length}</b>{words[0]}</span><span><b>{decisions.length - alone.length}</b>{words[1]}</span><span><b>{alone.filter((d) => d.right === false).length}</b>{words[2]}</span></p>
      <div ref={map} className="gat-map" style={{ height: tall, "--g": `${gate * 100}%`, "--gat-w": alarm } as CSSProperties} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e.clientX); }} onPointerMove={(e) => e.buttons && drag(e.clientX)}>
        {spots.map((s) => <i key={s.id} title={s.label} data-in={s.sure >= gate || undefined} data-bad={s.right === false || undefined} style={{ left: `${s.x}%`, bottom: s.y * 20 - 2 }} />)}
        <span className="gat-bar" />
        <input type="range" aria-label={label} min={0} max={1} step={0.01} value={gate} onChange={(e) => set(+e.target.value)} aria-valuetext={`${Math.round(gate * 100)}%`} />
      </div>
      <p className="gat-x"><span>Unsure</span><b>{Math.round(gate * 100)}%</b><span>Sure</span></p>
    </section>
  );
}
