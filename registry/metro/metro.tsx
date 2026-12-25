"use client";

/**
 * Metro: work done by several people or agents, drawn as a metro map. Everyone is a line, every
 * step a station, and trains ride as far as the work has come. Lines meet where work is handed over.
 *
 * The idea comes from Agent Metro Map by affectUI. This is an independent version of it.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type Station = {
  id: string;
  label: string;
  /** Column and row on the map, from 0. */
  x: number;
  y: number;
  /** Where the label stands. */
  side?: "top" | "bottom" | "right";
  /** Which end of the label is at the station, to keep it clear of a line. */
  align?: "start" | "middle" | "end";
};
export type MetroLine = {
  id: string;
  name: string;
  color: string;
  /** Stations in order, each with the second the train gets there. */
  stops: { station: string; at: number }[];
};
export type MetroProps = {
  stations: Station[];
  lines: MetroLine[];
  /** Second to show. Leave it out and the trains ride by themselves. */
  time?: number;
  /** Speed when it rides by itself. */
  speed?: number;
  /** Called when a station is reached for the first time. */
  onArrive?: (station: Station) => void;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.mtr{position:relative;width:100%;container-type:inline-size;color:var(--mtr-i);background:var(--mtr-p)}
.mtr-keys{display:flex;flex-wrap:wrap;gap:4px 6px;margin:0 0 14px;padding:0;list-style:none}
.mtr-keys button{all:unset;box-sizing:border-box;min-height:44px;padding:0 14px 0 10px;border-radius:22px;display:flex;align-items:center;gap:9px;font-size:15px;font-weight:550;cursor:pointer;transition:background-color .2s,opacity .25s;-webkit-tap-highlight-color:transparent}
.mtr-keys button::before{content:"";width:22px;height:8px;border-radius:4px;background:var(--mtr-c)}
.mtr-keys button:hover,.mtr-keys button[aria-pressed=true]{background:color-mix(in srgb,var(--mtr-i) 9%,transparent)}
.mtr-keys button:focus-visible{outline:3px solid var(--mtr-i);outline-offset:-3px}
.mtr svg{display:block;width:100%;height:auto;overflow:visible}
.mtr-line{transition:opacity .25s}
.mtr-stop text{font-size:15px;font-weight:550;fill:var(--mtr-i);opacity:.55;transition:opacity .3s}
.mtr-stop[data-on] text{opacity:1}
.mtr-stop circle{fill:var(--mtr-p);stroke:var(--mtr-c);transition:r .45s cubic-bezier(.3,1.7,.5,1),fill .25s}
.mtr-stop[data-on] circle{fill:var(--mtr-c)}
.mtr-stop[data-many] circle{stroke:var(--mtr-i)}
.mtr-stop[data-many][data-on] circle{fill:var(--mtr-p)}
.mtr-say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`;

type P = [number, number];
/** Straight, then along a diagonal, as on every metro map, with the corners rounded off. The diagonal lies at the busier end. */
function track(points: P[], busy: number[], tall: boolean) {
  const raw: P[] = [points[0]!];
  const marks = [0];
  points.slice(1).forEach((b, i) => {
    const a = points[i]!;
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const d = Math.min(Math.abs(dx), Math.abs(dy));
    const [long, ax] = tall ? [Math.abs(dy), 1] : [Math.abs(dx), 0];
    if (d > 0.5 && long > d + 0.5) {
      const s = Math.sign(ax ? dy : dx) * (long - d);
      if (busy[i + 1]! >= busy[i]!) raw.push(ax ? [a[0], a[1] + s] : [a[0] + s, a[1]]);
      else raw.push(ax ? [b[0], b[1] - s] : [b[0] - s, b[1]]);
    }
    raw.push(b);
    marks.push(raw.length - 1);
  });
  const out: P[] = [raw[0]!];
  const at: number[] = [0];
  let len = 0;
  const add = (p: P) => {
    const l = out[out.length - 1]!;
    len += Math.hypot(p[0] - l[0], p[1] - l[1]);
    out.push(p);
  };
  for (let i = 1; i < raw.length; i++) {
    const [a, b, c] = [raw[i - 1]!, raw[i]!, raw[i + 1]];
    if (c && !marks.includes(i)) {
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
      const r = Math.min(14, l1 / 2, l2 / 2);
      const p: P = [b[0] - ((b[0] - a[0]) / l1) * r, b[1] - ((b[1] - a[1]) / l1) * r];
      const q: P = [b[0] + ((c[0] - b[0]) / l2) * r, b[1] + ((c[1] - b[1]) / l2) * r];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        add([(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * b[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * b[1] + t * t * q[1]]);
      }
    } else add(b);
    if (marks.includes(i)) at.push(len);
  }
  const point = (l: number): [number, number, number] => {
    let left = Math.max(0, Math.min(len, l));
    for (let i = 1; i < out.length; i++) {
      const [a, b] = [out[i - 1]!, out[i]!];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (left <= d || i === out.length - 1) {
        const t = d ? Math.min(1, left / d) : 0;
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI];
      }
      left -= d;
    }
    return [...out[0]!, 0];
  };
  return { d: `M${out.map((p) => p.map((n) => n.toFixed(2)).join(" ")).join("L")}`, len, at, point };
}

export function Metro({ stations, lines, time, speed = 1, onArrive, label = "Progress", ink = "#111113", paper = "#ffffff", className, style }: MetroProps) {
  const root = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(false);
  const [only, setOnly] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const now = useRef(time ?? 0);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    const size = new ResizeObserver(([e]) => setTall(e!.contentRect.width < 620));
    size.observe(root.current!);
    return () => size.disconnect();
  }, []);

  const map = useMemo(() => {
    const cols = Math.max(...stations.map((s) => s.x));
    const rows = Math.max(...stations.map((s) => s.y));
    // On a narrow screen the map lies on its side, so the words keep their size.
    const [gx, gy, px, py] = tall ? [360 / (rows + 1.1), 74, 24, 24] : [112, 92, 60, 44];
    const place = (s: Station): P => (tall ? [px + s.y * gx, py + s.x * gy] : [px + s.x * gx, py + s.y * gy]);
    const spots = new Map(stations.map((s) => [s.id, place(s)]));
    return {
      w: tall ? 360 : px * 2 + cols * gx,
      h: py * 2 + (tall ? cols * gy : rows * gy),
      spots,
      tracks: lines.map((l, me) => {
        // Lines on the same track run side by side.
        const aside = l.stops.map(() => 0);
        l.stops.slice(1).forEach((b, i) => {
          const pair = [l.stops[i]!.station, b.station].sort().join("|");
          const same = lines.map((q, n) => (q.stops.some((x, k) => k > 0 && [q.stops[k - 1]!.station, x.station].sort().join("|") === pair) ? n : -1)).filter((n) => n >= 0);
          if (same.length > 1) aside[i] = aside[i + 1] = (same.indexOf(me) - (same.length - 1) / 2) * 10;
        });
        const at = l.stops.map((s, i): P => {
          const [x, y] = spots.get(s.station)!;
          return tall ? [x + aside[i]!, y] : [x, y + aside[i]!];
        });
        return track(at, l.stops.map((s) => lines.filter((q) => q.stops.some((x) => x.station === s.station)).length), tall);
      }),
    };
  }, [stations, lines, tall]);

  const first = useMemo(() => new Map(stations.map((s) => [s.id, Math.min(...lines.flatMap((l) => l.stops.filter((q) => q.station === s.id).map((q) => q.at)))])), [stations, lines]);
  const end = Math.max(...lines.flatMap((l) => l.stops.map((s) => s.at)));

  const arrive = useRef(onArrive);
  useEffect(() => void (arrive.current = onArrive));

  const draw = useCallback((t: number) => {
    const el = root.current!;
    lines.forEach((l, i) => {
      const tr = map.tracks[i]!;
      let k = 0;
      while (k < l.stops.length - 1 && l.stops[k + 1]!.at <= t) k++;
      const [a, b] = [l.stops[k]!, l.stops[k + 1]];
      // Trains leave and arrive softly.
      const u = b ? Math.max(0, Math.min(1, (t - a.at) / (b.at - a.at))) : 0;
      const go = tr.at[k]! + (b ? (tr.at[k + 1]! - tr.at[k]!) * (u * u * (3 - 2 * u)) : 0);
      const g = el.querySelector<SVGGElement>(`[data-line="${CSS_ID(l.id)}"]`)!;
      const started = t >= l.stops[0]!.at;
      (g.children[1] as SVGElement).style.strokeDasharray = `${started ? go.toFixed(2) : 0} ${tr.len + 20}`;
      (g.children[1] as SVGElement).style.opacity = started && go > 0 ? "1" : "0";
      const train = el.querySelector<SVGGElement>(`[data-train="${CSS_ID(l.id)}"]`)!;
      const [x, y, r] = tr.point(go);
      train.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(1)})`);
      train.style.opacity = started && b ? "1" : "0";
    });
    stations.forEach((s) => {
      const on = t >= first.get(s.id)!;
      el.querySelector(`[data-stop="${CSS_ID(s.id)}"]`)!.toggleAttribute("data-on", on);
      if (on && !seen.current.has(s.id)) {
        seen.current.add(s.id);
        if (first.get(s.id)! > 0) {
          setSaid(`${s.label} reached`);
          arrive.current?.(s);
        }
      }
    });
  }, [lines, stations, map, first]);

  useEffect(() => {
    if (time !== undefined) {
      now.current = time;
      return draw(time);
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = end;
      return draw(end);
    }
    draw(now.current);
    let frame = 0;
    let last = 0;
    const tick = (t: number) => {
      if (last) now.current = Math.min(end, now.current + Math.min(0.05, (t - last) / 1000) * speed);
      last = t;
      draw(now.current);
      frame = now.current < end ? requestAnimationFrame(tick) : 0;
    };
    const eye = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e!.isIntersecting && now.current < end) frame = requestAnimationFrame(tick);
    });
    eye.observe(root.current!);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [time, speed, draw, end]);

  const many = (id: string) => lines.filter((l) => l.stops.some((s) => s.station === id));
  return (
    <div ref={root} role="group" aria-label={label} className={`mtr${className ? ` ${className}` : ""}`} style={{ "--mtr-i": ink, "--mtr-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-metro" precedence="default">{CSS}</style>
      <ul className="mtr-keys">
        {lines.map((l) => (
          <li key={l.id}>
            <button type="button" aria-pressed={only === l.id} style={{ "--mtr-c": l.color, opacity: only && only !== l.id ? 0.45 : 1 } as CSSProperties} onClick={() => setOnly(only === l.id ? null : l.id)}>{l.name}</button>
          </li>
        ))}
      </ul>
      <svg viewBox={`0 0 ${map.w} ${map.h}`} style={{ maxWidth: map.w * 1.15 }} role="img" aria-label={lines.map((l) => `${l.name}: ${l.stops.map((s) => stations.find((q) => q.id === s.station)!.label).join(", ")}`).join(". ")}>
        {lines.map((l, i) => (
          <g key={l.id} data-line={CSS_ID(l.id)} className="mtr-line" fill="none" stroke={l.color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: only && only !== l.id ? 0.12 : 1 }}>
            <path d={map.tracks[i]!.d} opacity=".2" />
            <path d={map.tracks[i]!.d} />
          </g>
        ))}
        {stations.map((s) => {
          const [x, y] = map.spots.get(s.id)!;
          const on = many(s.id);
          const side = tall ? "right" : s.side ?? "top";
          return (
            <g key={s.id} data-stop={CSS_ID(s.id)} data-many={on.length > 1 || undefined} className="mtr-stop" transform={`translate(${x} ${y})`} style={{ "--mtr-c": on[0]?.color, opacity: only && !on.some((l) => l.id === only) ? 0.2 : 1 } as CSSProperties}>
              <circle r={on.length > 1 ? 11 : 7} strokeWidth="4" />
              <text textAnchor={side === "right" ? "start" : s.align ?? "middle"} x={side === "right" ? 20 : s.align === "end" ? 9 : s.align === "start" ? -9 : 0} y={side === "right" ? 5 : side === "top" ? -21 : 34} stroke={paper} strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">{s.label}</text>
            </g>
          );
        })}
        {lines.map((l) => (
          <g key={l.id} data-train={CSS_ID(l.id)} style={{ opacity: 0 }}>
            <rect x="-17" y="-9" width="34" height="18" rx="7" fill={l.color} stroke={paper} strokeWidth="3" />
            <path d="M-9 0H-3M3 0H9" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          </g>
        ))}
      </svg>
      <p className="mtr-say" aria-live="polite">{said}</p>
    </div>
  );
}
const CSS_ID = (s: string) => s.replace(/[^\w-]/g, "_");
