"use client";

/**
 * Climb: a route and its hills, tied together. Move along the hills and a dot runs along the route. Pull over a stretch to measure it.
 *
 * The idea comes from the activity page on Strava. This is an independent version of it.
 */

import { useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type ClimbPoint = { /** Place on the map, 0 to 100 across and 0 to 60 down. */ x: number; y: number; /** Height in metres. */ h: number };

export type ClimbProps = {
  points: ClimbPoint[];
  /** Length of the whole route in kilometres. */
  km: number;
  /** Drawn under the route, in the same 100 by 60 field. */
  map?: ReactNode;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.clb{box-sizing:border-box;width:100%;color:var(--clb-i);background:var(--clb-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.clb *{box-sizing:border-box}
.clb p,.clb ul,.clb ol{margin:0;padding:0;list-style:none}
:where(.clb) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.clb :focus-visible{outline:3px solid var(--clb-i);outline-offset:2px}
.clb{border-radius:26px;overflow:hidden}
.clb-map{display:block;width:100%;height:auto;cursor:crosshair}
.clb-nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:18px 20px 6px}.clb-nums b{display:block;font-size:clamp(23px,5.500vw,34px);line-height:1.05;font-weight:650;letter-spacing:-.045em;font-variant-numeric:tabular-nums;white-space:nowrap}.clb-nums span{font-size:15px;opacity:.72}
.clb-h{position:relative;height:150px;margin:0 20px 20px;touch-action:pan-y;cursor:ew-resize;user-select:none;-webkit-user-select:none;border-radius:8px}.clb-h svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.clb-pin{position:absolute;top:0;bottom:0;width:2.5px;margin-left:-1.25px;border-radius:2px;background:var(--clb-i);pointer-events:none}.clb-pin i{position:absolute;left:50%;width:15px;height:15px;margin:-7.5px;border-radius:50%;background:var(--clb-i);border:3px solid var(--clb-p)}
.clb-dot{transition:r .2s}
@media (prefers-reduced-motion:reduce){.clb,.clb *{transition:none!important;animation:none!important}}
`;

export function Climb({ points, km, map, label = "Route", ink = "#111113", paper = "#ffffff", accent = "#e8431a", className, style }: ClimbProps) {
  const id = useId();
  const hills = useRef<HTMLDivElement>(null);
  const hand = useRef<{ from: number; far: boolean } | null>(null);
  const [t, setT] = useState<number | null>(null);
  const [part, setPart] = useState<[number, number] | null>(null);
  const d = useMemo(() => {
    const dist = [0];
    for (let i = 1; i < points.length; i++) dist.push(dist[i - 1]! + Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y));
    const all = dist.at(-1) || 1, share = dist.map((v) => v / all), hs = points.map((p) => p.h);
    return { share, low: Math.min(...hs), high: Math.max(...hs) };
  }, [points]);
  const at = (s: number): ClimbPoint => {
    let i = d.share.findIndex((v) => v >= s);
    if (i < 1) i = i < 0 ? points.length - 1 : 1;
    const a = points[i - 1]!, b = points[i]!, k = Math.max(0, Math.min(1, (s - d.share[i - 1]!) / (d.share[i]! - d.share[i - 1]! || 1)));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, h: a.h + (b.h - a.h) * k };
  };
  const level = (h: number) => 100 - ((h - d.low) / (d.high - d.low || 1)) * 82 - 8;
  const cut = (a: number, b: number) => [at(a), ...points.filter((_, i) => d.share[i]! > a && d.share[i]! < b), at(b)];
  const up = (list: ClimbPoint[]) => list.reduce((s, p, i) => (i ? s + Math.max(0, p.h - list[i - 1]!.h) : 0), 0);
  const line = (list: ClimbPoint[]) => list.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("");
  const hill = points.map((p, i) => `L${(d.share[i]! * 100).toFixed(2)} ${level(p.h).toFixed(2)}`).join("");
  const read = (e: PointerEvent) => { const r = hills.current!.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  const slope = (s: number) => { const a = Math.max(0, s - 0.012), b = Math.min(1, s + 0.012); return ((at(b).h - at(a).h) / ((b - a) * km * 1000)) * 100; };
  const pc = (v: number) => `${v < -0.05 ? "−" : ""}${Math.abs(v).toFixed(1)}%`;
  const span = part && part[1] - part[0] > 0.01 ? part : null;
  const here = t === null ? null : at(t);
  const nums: [string, string][] = span
    ? [[`${((span[1] - span[0]) * km).toFixed(1)} km`, "this stretch"], [`${Math.round(up(cut(...span)))} m`, "uphill"], [pc(((at(span[1]).h - at(span[0]).h) / ((span[1] - span[0]) * km * 1000)) * 100), "average slope"]]
    : here && t !== null ? [[`${(t * km).toFixed(1)} km`, "from the start"], [`${Math.round(here.h)} m`, "high"], [pc(slope(t)), "slope here"]]
    : [[`${km.toFixed(1)} km`, "in total"], [`${Math.round(up(points))} m`, "uphill"], [`${Math.round(d.high)} m`, "highest point"]];
  const onMap = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 60;
    let best = 0, near = 1e9;
    points.forEach((p, i) => { const q = Math.hypot(p.x - x, p.y - y); if (q < near) { near = q; best = i; } });
    setT(near < 9 ? d.share[best]! : null);
  };
  const start = points[0]!, end = points.at(-1)!;
  return (
    <div className={`clb${className ? ` ${className}` : ""}`} style={{ "--clb-i": ink, "--clb-p": paper, "--clb-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-climb" precedence="default">{CSS}</style>
      <svg className="clb-map" viewBox="0 0 100 60" onPointerMove={onMap} onPointerDown={onMap} onPointerLeave={() => setT(null)} aria-hidden>
        {map}
        <path d={line(points)} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
        <path d={line(points)} fill="none" stroke={accent} strokeWidth="1.300" strokeLinejoin="round" strokeLinecap="round" opacity={span ? 0.35 : 1} />
        {span ? <path d={line(cut(...span))} fill="none" stroke={accent} strokeWidth="1.900" strokeLinejoin="round" strokeLinecap="round" /> : null}
        <circle cx={start.x} cy={start.y} r="1.600" fill="#fff" stroke="#111113" strokeWidth=".8" /><circle cx={end.x} cy={end.y} r="1.600" fill="#111113" stroke="#fff" strokeWidth=".6" />
        {here ? <circle className="clb-dot" cx={here.x} cy={here.y} r="2.100" fill={accent} stroke="#fff" strokeWidth=".9" /> : null}
      </svg>
      <div className="clb-nums" aria-live="off">{nums.map(([a, b]) => <div key={b}><b>{a}</b><span>{b}</span></div>)}</div>
      <div
        ref={hills} className="clb-h" role="slider" tabIndex={0} aria-label={`${label}, move along it`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((t ?? 0) * 100)} aria-valuetext={nums.map((n) => n.join(" ")).join(", ")}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); const v = read(e); hand.current = { from: v, far: false }; setPart(null); setT(v); }}
        onPointerMove={(e) => { const v = read(e), h = hand.current; setT(v); if (h && e.pointerType === "mouse") setPart(v < h.from ? [v, h.from] : [h.from, v]); }}
        onPointerUp={(e) => { hand.current = null; if (e.pointerType !== "mouse") setT(null); }} onPointerCancel={() => { hand.current = null; setT(null); }} onPointerLeave={() => !hand.current && setT(null)}
        onBlur={() => { setT(null); setPart(null); }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key === "Escape") { setPart(null); setT(null); return; }
          const now = t ?? 0, to = { ArrowRight: now + 0.02, ArrowLeft: now - 0.02, Home: 0, End: 1 }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          const v = Math.max(0, Math.min(1, to));
          if (e.shiftKey) { const a = part && Math.abs(part[0] - now) < 0.001 ? part[1] : part ? part[0] : now; setPart(v < a ? [v, a] : [a, v]); } else setPart(null);
          setT(v);
        }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <defs><clipPath id={id}><rect x={(span?.[0] ?? 0) * 100} y="-5" width={((span ? span[1] - span[0] : 1)) * 100} height="110" /></clipPath></defs>
          <path d={`M0 100${hill}L100 100z`} fill={accent} opacity=".2" />
          <g clipPath={`url(#${id})`}><path d={`M0 100${hill}L100 100z`} fill={accent} opacity=".45" /><path d={hill.replace("L", "M")} fill="none" stroke={accent} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></g>
        </svg>
        {here && t !== null ? <div className="clb-pin" style={{ left: `${t * 100}%` }}><i style={{ top: `${level(here.h)}%` }} /></div> : null}
      </div>
    </div>
  );
}
