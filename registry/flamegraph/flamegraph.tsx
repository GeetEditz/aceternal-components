"use client";

/**
 * FlameGraph: where the time of a run went, as layers of blocks. Press a block and it grows to the full width.
 *
 * The idea comes from Agent Flame Graph by affectUI. This is an independent version of it.
 */

import { useMemo, useState, type CSSProperties } from "react";

export type Flame = { id: string; label: string; /** Length in seconds. */ time: number; color?: string; children?: Flame[] };
export type FlameGraphProps = {
  root: Flame;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.fla{box-sizing:border-box;width:100%;color:var(--fla-i);background:var(--fla-p);font-size:16px;letter-spacing:-.01em}
.fla button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.fla :focus-visible{outline:3px solid var(--fla-i);outline-offset:2px}
.fla-all{position:relative;overflow:hidden}
.fla-all button{all:unset;box-sizing:border-box;position:absolute;height:44px;padding:0 12px;border-radius:9px;display:flex;align-items:center;overflow:hidden;cursor:pointer;white-space:nowrap;font-size:15px;font-weight:600;box-shadow:inset 0 0 0 1.5px var(--fla-p);transition:left .6s cubic-bezier(.3,1.05,.3,1),width .6s cubic-bezier(.3,1.05,.3,1),opacity .3s}
.fla-all button:focus-visible{outline:3px solid var(--fla-i);outline-offset:-4px}
.fla-all button span{overflow:hidden;text-overflow:ellipsis}
.fla p{margin:16px 0 0;min-height:24px;font-variant-numeric:tabular-nums}.fla p b{font-weight:650}
@media (prefers-reduced-motion:reduce){.fla,.fla *{transition:none!important;animation:none!important}}
`;

type Spot = Flame & { x: number; depth: number; tone: string };
function lay(f: Flame, x: number, depth: number, tone: string, out: Spot[]) {
  const c = f.color ?? tone;
  out.push({ ...f, x, depth, tone: c });
  let at = x;
  f.children?.forEach((k) => {
    lay(k, at, depth + 1, c, out);
    at += k.time;
  });
  return out;
}
export function FlameGraph({ root, label = "Where the time went", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: FlameGraphProps) {
  const spots = useMemo(() => lay(root, 0, 0, accent, []), [root, accent]);
  const [on, setOn] = useState(root.id);
  const [over, setOver] = useState<string | null>(null);
  const focus = spots.find((s) => s.id === on) ?? spots[0]!;
  const said = spots.find((s) => s.id === over) ?? focus;
  return (
    <section aria-label={label} className={`fla${className ? ` ${className}` : ""}`} style={{ "--fla-i": ink, "--fla-p": paper, "--fla-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-flamegraph" precedence="default">{CSS}</style>
      <div className="fla-all" style={{ height: (Math.max(...spots.map((s) => s.depth)) + 1) * 47 }} onPointerLeave={() => setOver(null)}>
        {spots.map((s) => {
          // Whatever holds the picked block stays above it at full width.
          const holds = s.x <= focus.x && s.x + s.time >= focus.x + focus.time && s.depth <= focus.depth;
          const left = holds ? 0 : ((s.x - focus.x) / focus.time) * 100;
          const wide = holds ? 100 : (s.time / focus.time) * 100;
          const out = left >= 99.99 || left + wide <= 0.01;
          return <button key={s.id} type="button" tabIndex={out ? -1 : 0} aria-hidden={out || undefined} aria-label={`${s.label}, ${s.time} seconds`} onPointerEnter={() => setOver(s.id)} onFocus={() => setOver(s.id)} onClick={() => setOn(on === s.id ? root.id : s.id)} style={{ left: `${left}%`, width: `${wide}%`, top: s.depth * 47, background: `color-mix(in srgb, ${s.tone} ${100 - Math.min(3, s.depth) * 9}%, ${paper})`, color: "#fff", opacity: holds && s.id !== focus.id ? 0.55 : 1 }}><span>{s.label}</span></button>;
        })}
      </div>
      <p><b>{said.label}</b> {said.time.toFixed(1)} s, {Math.round((said.time / root.time) * 100)}% of the run</p>
    </section>
  );
}
