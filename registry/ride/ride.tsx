"use client";

/**
 * Ride: the way of a car or a parcel to you, on a small map that follows it, with the minutes that are left.
 *
 * The idea comes from the live trip in Uber. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export type RideStop = { /** Where on the way, from 0 to 1. */ at: number; text: string };

export type RideProps = {
  /** Corners of the way, on a map of 600 by 420. */
  route: [number, number][];
  /** Streets, as SVG paths. */
  streets: string[];
  /** Parks, water and houses. */
  areas?: { path: string; color: string }[];
  /** How far it is, from 0 to 1. It drives there smoothly. */
  progress: number;
  /** Minutes for the whole way. */
  minutes: number;
  /** What is said from each point on. */
  stops: RideStop[];
  doneText?: string;
  driver?: { name: string; note: string; plate?: string; photo?: ReactNode };
  /** Buttons beside the driver. */
  actions?: ReactNode;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rid{box-sizing:border-box;width:100%;color:var(--rid-i);background:var(--rid-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.rid *{box-sizing:border-box}
.rid p,.rid ul,.rid ol{margin:0;padding:0;list-style:none}
:where(.rid) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.rid :focus-visible{outline:3px solid var(--rid-i);outline-offset:2px}
.rid{background:none}
.rid-box{position:relative;overflow:hidden;border-radius:28px;background:color-mix(in srgb,var(--rid-i) 6%,var(--rid-p))}
.rid-map{display:block;width:100%;height:320px;background:var(--land)}
.rid-card{position:relative;margin-top:-26px;padding:20px 20px 18px;border-radius:26px 26px 0 0;background:var(--rid-p)}
.rid-top{display:flex;align-items:flex-end;justify-content:space-between;gap:16px}.rid-top p{font-weight:600;font-size:17px;text-wrap:balance}
.rid-top b{font-size:46px;line-height:.95;font-weight:680;letter-spacing:-.055em;font-variant-numeric:tabular-nums;white-space:nowrap}.rid-top b span{font-size:20px;letter-spacing:-.02em;margin-left:5px}
.rid-bar{display:flex;gap:5px;margin:16px 0 0}.rid-bar i{height:7px;border-radius:4px;overflow:hidden;background:color-mix(in srgb,var(--rid-i) 13%,var(--rid-p))}.rid-bar b{display:block;height:100%;border-radius:4px;background:var(--rid-a);transform-origin:0 0}
.rid-who{display:flex;align-items:center;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid color-mix(in srgb,var(--rid-i) 12%,transparent)}.rid-who>div{flex:1;min-width:0}.rid-who b{font-weight:650}.rid-pic{width:46px;height:46px;border-radius:50%;overflow:hidden;flex:none}.rid-pic>*{display:block;width:100%;height:100%}
.rid-who p{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rid-plate{padding:4px 9px;border-radius:8px;border:2px solid var(--rid-i);font-weight:700;font-size:15px;letter-spacing:.02em;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.rid,.rid *{transition:none!important;animation:none!important}}
`;

/** How wide the thing is now, in pixels. */
function useWidth(ref: RefObject<HTMLElement | null>, first = 860) {
  const [w, setW] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return w;
}

/** A number that can be put somewhere, or glide there and slow down on its own. */
function useGlide(first: number) {
  const at = useRef(first);
  const raf = useRef(0);
  const [p, setP] = useState(first);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const put = (v: number) => {
    cancelAnimationFrame(raf.current);
    at.current = v;
    setP(v);
  };
  const glide = (to: number, tau = 0.11) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put(to);
    cancelAnimationFrame(raf.current);
    const from = at.current;
    let start = 0;
    const tick = (n: number) => {
      start ||= n;
      const left = (from - to) * Math.exp((start - n) / 1000 / tau);
      if (Math.abs(left) < 0.0015) return put(to);
      at.current = to + left;
      setP(at.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return { p, at, put, glide };
}

export function Ride({ route, streets, areas = [], progress, minutes, stops, doneText = "It is here", driver, actions, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: RideProps) {
  const g = useGlide(progress);
  const box = useRef<HTMLDivElement>(null);
  const w = Math.max(1, useWidth(box, 460));
  const glide = useRef(g.glide);
  useEffect(() => { glide.current = g.glide; });
  useEffect(() => { glide.current(progress, 0.6); }, [progress]);
  const legs = useMemo(() => {
    let sum = 0;
    return route.slice(1).map((b, i) => {
      const a = route[i]!;
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const leg = { a, b, from: sum, long };
      sum += long;
      return leg;
    });
  }, [route]);
  const whole = legs.reduce((n, l) => n + l.long, 0);
  const spot = (d: number) => {
    const at = Math.max(0, Math.min(whole, d));
    const l = legs.find((q) => at <= q.from + q.long) ?? legs[legs.length - 1]!;
    const k = (at - l.from) / l.long;
    return [l.a[0] + (l.b[0] - l.a[0]) * k, l.a[1] + (l.b[1] - l.a[1]) * k] as const;
  };
  const p = Math.max(0, Math.min(1, g.p));
  const far = p * whole;
  // It cuts the corners a little and turns while it does.
  const [ax, ay] = spot(far - 9);
  const [bx, by] = spot(far + 9);
  const x = (ax + bx) / 2;
  const y = (ay + by) / 2;
  const turn = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const end = route[route.length - 1]!;
  const wide = Math.min(1, w / 460) * (300 - 90 * p);
  const high = (wide * 320) / w;
  const cx = x + (end[0] - x) * 0.22;
  const cy = y + (end[1] - y) * 0.22 + high * 0.04;
  const left = Math.ceil(minutes * (1 - progress));
  const now = stops.findLast((s) => progress >= s.at) ?? stops[0];
  const line = route.map((q) => q.join(",")).join(" ");
  return (
    <div className={`rid${className ? ` ${className}` : ""}`} style={{ "--rid-i": ink, "--rid-p": paper, "--rid-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-ride" precedence="default">{CSS}</style>
      <div ref={box} className="rid-box" style={{ "--land": "color-mix(in srgb,var(--rid-i) 7%,var(--rid-p))" } as CSSProperties}>
        <svg className="rid-map" viewBox={`${(cx - wide / 2).toFixed(2)} ${(cy - high / 2).toFixed(2)} ${wide.toFixed(2)} ${high.toFixed(2)}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map of the way">
          {areas.map((a) => <path key={a.path} d={a.path} fill={a.color} />)}
          {streets.map((d) => <path key={d} d={d} fill="none" stroke={`color-mix(in srgb, ${ink} 3%, ${paper})`} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />)}
          <polyline points={line} fill="none" stroke={ink} strokeOpacity=".24" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
          <polyline points={line} fill="none" stroke={accent} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`0 ${p} 2`} />
          <circle cx={end[0]} cy={end[1]} r="8" fill={ink} /><circle cx={end[0]} cy={end[1]} r="3" fill={paper} />
          <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)})`}>
            <rect x="-13" y="-6.500" width="26" height="14" rx="5" fill="#000" opacity=".16" />
            <rect x="-13" y="-7" width="26" height="14" rx="5" fill="#111113" stroke="#fff" strokeWidth="1.200" />
            <path d="M3.500-5.200h2.200c1.800 1.500 1.800 8.900 0 10.400H3.500c.9-3 .9-7.400 0-10.400z" fill="#a9c4ff" /><path d="M-7.500-4.800h-1.200c-1.100 1.500-1.100 8.100 0 9.600h1.200c-.6-3-.6-6.600 0-9.600z" fill="#a9c4ff" />
            <path d="M11.600-5v2.200M11.600 2.800V5" stroke="#ffd34d" strokeWidth="1.600" strokeLinecap="round" />
          </g>
        </svg>
        <div className="rid-card">
          <div className="rid-top"><p aria-live="polite">{progress >= 1 ? doneText : now?.text}</p><b>{left ? <>{left}<span>min</span></> : "Now"}</b></div>
          <div className="rid-bar" aria-hidden>{stops.map((s, i) => { const to = stops[i + 1]?.at ?? 1; return <i key={s.at} style={{ flex: to - s.at }}><b style={{ transform: `scaleX(${Math.max(0, Math.min(1, (p - s.at) / (to - s.at || 1)))})` }} /></i>; })}</div>
          {driver ? <div className="rid-who">{driver.photo ? <span className="rid-pic">{driver.photo}</span> : null}<div><b>{driver.name}</b><p>{driver.note}</p></div>{driver.plate ? <span className="rid-plate">{driver.plate}</span> : null}{actions}</div> : null}
        </div>
      </div>
    </div>
  );
}
