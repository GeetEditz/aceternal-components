"use client";

/*
  DrawArea: circle the part of the map you like. The rough line tidies itself, the rest fades, and only the places
  inside stay. Pull the area somewhere else and the places change as it goes.

  The idea comes from drawing a search area on Zillow. This is an independent version, with no code of theirs.
  Self-contained: React only.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type AreaPlace = { id: string; /** From 0 to 1 across and down the map. */ x: number; y: number; /** On its tag, such as a price. */ tag: string; /** Read out by screen readers. */ label?: string };
export type AreaPoint = [number, number];

export type DrawAreaProps = {
  /** The map: a picture, an SVG or a live map. */
  children: ReactNode;
  places: AreaPlace[];
  /** An area to start with, as points from 0 to 1. */
  defaultArea?: AreaPoint[];
  /** Called with the ids inside, or with null when there is no area. */
  onChange?: (inside: string[] | null) => void;
  /** The place to point out. */
  active?: string | null;
  onActiveChange?: (id: string | null) => void;
  onPick?: (id: string) => void;
  /** Colour of the line. */
  accent?: string;
  /** Colour the rest of the map fades to. */
  fade?: string;
  words?: { hint: string; one: string; many: string; clear: string; none: string };
  className?: string;
  style?: CSSProperties;
};

const WORDS = { hint: "Draw around an area", one: "home here", many: "homes here", clear: "Clear", none: "No homes here" };
const N = 72;

const CSS = `
.dra{position:relative;overflow:hidden;font-family:inherit;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;isolation:isolate;color:#14161a}
.dra-m{position:absolute;inset:0}
.dra-m>*{width:100%;height:100%;display:block}
.dra-s{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;outline:none}
.dra-s[data-in]{cursor:grab}
.dra-s[data-pull]{cursor:grabbing}
.dra-s:focus-visible{outline:3px solid var(--dra-a);outline-offset:-5px;border-radius:inherit}
.dra-o{transition:opacity .4s}
.dra-h{all:unset;position:absolute;left:0;top:0;height:0;width:0;cursor:pointer;z-index:1}
.dra-h[data-top]{z-index:3}
.dra-h i{position:absolute;left:-7px;top:-7px;width:14px;height:14px;box-sizing:border-box;border-radius:50%;background:#14161a;border:2.5px solid #fff;box-shadow:0 1px 3px rgb(0 0 0/.3);transition:transform .35s cubic-bezier(.3,1.4,.5,1),opacity .3s}
.dra-h b{position:absolute;left:0;bottom:9px;transform:translateX(-50%) scale(.2);transform-origin:50% calc(100% + 9px);opacity:0;height:34px;padding:0 12px;border-radius:17px;display:flex;align-items:center;font-size:15px;font-weight:700;letter-spacing:-.02em;white-space:nowrap;background:#fff;color:#14161a;box-shadow:0 1px 2px rgb(0 0 0/.2),0 6px 14px -4px rgb(0 0 0/.3);transition:transform .42s cubic-bezier(.3,1.5,.45,1),opacity .16s,background .18s,color .18s;pointer-events:none;font-variant-numeric:tabular-nums}
.dra-h b::after{content:"";position:absolute;left:50%;bottom:-4px;width:11px;height:11px;margin-left:-5.5px;background:inherit;transform:rotate(45deg);border-radius:0 0 3px 0}
.dra-h[data-on] b{transform:translateX(-50%);opacity:1;pointer-events:auto}
.dra-h[data-off] i{transform:scale(.6);opacity:.45}
.dra-h[data-top] b,.dra-h:hover b{background:#14161a;color:#fff}
.dra-h:focus-visible b{outline:3px solid var(--dra-a);outline-offset:2px}
.dra-b{position:absolute;left:16px;top:16px;height:48px;display:flex;align-items:center;border-radius:24px;background:#fff;box-shadow:0 1px 2px rgb(0 0 0/.14),0 8px 22px -8px rgb(0 0 0/.3);font-size:16px;font-weight:650;letter-spacing:-.015em;z-index:4;padding:0 20px 0 16px;gap:10px;pointer-events:none}
.dra-b svg{width:22px;height:22px;fill:none;stroke:var(--dra-a);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.dra-b b{font-size:22px;font-weight:780;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.dra-b button{all:unset;pointer-events:auto;cursor:pointer;height:36px;padding:0 14px;margin:0 -14px 0 4px;border-radius:18px;background:#eceef0;font-size:15px;transition:background .15s}
.dra-b button:hover{background:#dfe2e5}
.dra-b button:focus-visible{outline:3px solid var(--dra-a);outline-offset:1px}
@media(prefers-reduced-motion:reduce){.dra *{transition-duration:.01ms!important}}
`;

const long = (p: AreaPoint[]) => p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]) : 0), 0);
/** The same line as n points, evenly spread, joined at the ends. */
function even(raw: AreaPoint[], n = N): AreaPoint[] {
  const p = [...raw, raw[0]!], all = long(p), out: AreaPoint[] = [];
  let i = 1, past = 0;
  for (let k = 0; k < n; k++) {
    const want = (k / n) * all;
    let d = Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]);
    while (past + d < want && i < p.length - 1) { past += d; i++; d = Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]); }
    const t = d ? (want - past) / d : 0;
    out.push([p[i - 1]![0] + (p[i]![0] - p[i - 1]![0]) * t, p[i - 1]![1] + (p[i]![1] - p[i - 1]![1]) * t]);
  }
  return out;
}
/** Takes the shake out of a hand-drawn line, without letting it shrink. */
function tidy(p: AreaPoint[]): AreaPoint[] {
  const pass = (a: AreaPoint[], m: number) => a.map((q, i) => { const l = a[(i + a.length - 1) % a.length]!, r = a[(i + 1) % a.length]!; return [q[0] + ((l[0] + r[0]) / 2 - q[0]) * m, q[1] + ((l[1] + r[1]) / 2 - q[1]) * m] as AreaPoint; });
  for (let i = 0; i < 16; i++) p = pass(pass(p, 0.6), -0.63);
  return p;
}
const round = (p: AreaPoint[], close: boolean) => {
  if (p.length < 2) return "";
  const mid = (a: AreaPoint, b: AreaPoint) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  const at = (q: AreaPoint) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  if (close) return `M${mid(p.at(-1)!, p[0]!)}${p.map((q, i) => `Q${at(q)} ${mid(q, p[(i + 1) % p.length]!)}`).join("")}Z`;
  return `M${at(p[0]!)}${p.slice(1, -1).map((q, i) => `Q${at(q)} ${mid(q, p[i + 2]!)}`).join("")}L${at(p.at(-1)!)}`;
};
const within = (p: AreaPoint[], x: number, y: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i]!, b = p[j]!; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

export function DrawArea({ children, places, defaultArea, onChange, active, onActiveChange, onPick, accent = "#e5322d", fade = "rgb(255 255 255/.66)", words = WORDS, className, style }: DrawAreaProps) {
  const root = useRef<HTMLDivElement>(null), line = useRef<SVGPathElement>(null), glow = useRef<SVGPathElement>(null), veil = useRef<SVGPathElement>(null), pad = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  const [area, setArea] = useState<AreaPoint[] | null>(defaultArea ? tidy(even(defaultArea)) : null);
  const [mode, setMode] = useState<"" | "draw" | "pull">("");
  const [over, setOver] = useState(false);
  const [mine, setMine] = useState<string | null>(null);
  const pen = useRef<AreaPoint[]>([]);
  const pull = useRef<{ x: number; y: number; from: AreaPoint[] } | null>(null);
  const anim = useRef(0);
  const top = active === undefined ? mine : active;
  const [w, h] = size;

  useEffect(() => { const ro = new ResizeObserver(() => { const r = root.current!; setSize([r.clientWidth, r.clientHeight]); }); ro.observe(root.current!); return () => { ro.disconnect(); cancelAnimationFrame(anim.current); }; }, []);

  /** Draws a closed area, in pixels. */
  const show = useCallback((p: AreaPoint[]) => { const d = round(p, true); line.current?.setAttribute("d", d); glow.current?.setAttribute("d", d); veil.current?.setAttribute("d", `M-9-9H${w + 9}V${h + 9}H-9Z${d}`); }, [w, h]);
  useEffect(() => { if (area && w && !anim.current) show(area.map(([x, y]) => [x * w, y * h])); }, [area, w, h, show]);

  const inside = area && w ? places.filter((p) => within(area, p.x, p.y)).map((p) => p.id) : null;
  const key = inside?.join() ?? null;
  const tell = useRef(onChange);
  useEffect(() => { tell.current = onChange; });
  useEffect(() => { if (w) tell.current?.(key === null ? null : key ? key.split(",") : []); }, [key, w]);

  const point = (id: string | null) => { setMine(id); onActiveChange?.(id); };
  const at = (e: PointerEvent): AreaPoint => { const b = root.current!.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };

  /** From the line as drawn to the tidy one, with a little spring. */
  const settle = (from: AreaPoint[], to: AreaPoint[]) => {
    cancelAnimationFrame(anim.current);
    const t0 = performance.now(), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const t = still ? 1 : Math.min(1, (now - t0) / 620), k = 1 - Math.exp(-6.5 * t) * Math.cos(9 * t) * (1 - t);
      show(from.map((p, i) => [p[0] + (to[i]![0] - p[0]) * k, p[1] + (to[i]![1] - p[1]) * k]));
      anim.current = t < 1 ? requestAnimationFrame(tick) : 0;
    };
    anim.current = requestAnimationFrame(tick);
  };

  const down = (e: PointerEvent) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = at(e);
    cancelAnimationFrame(anim.current); anim.current = 0;
    if (area && within(area, x / w, y / h)) { pull.current = { x, y, from: area }; setMode("pull"); return; }
    pen.current = [[x, y]];
    setMode("draw");
  };
  const move = (e: PointerEvent) => {
    const [x, y] = at(e);
    if (mode === "pull" && pull.current) {
      const f = pull.current.from, xs = f.map((p) => p[0]), ys = f.map((p) => p[1]);
      const dx = Math.max(0.01 - Math.min(...xs), Math.min(0.99 - Math.max(...xs), (x - pull.current.x) / w)), dy = Math.max(0.01 - Math.min(...ys), Math.min(0.99 - Math.max(...ys), (y - pull.current.y) / h));
      setArea(f.map(([a, b]) => [a + dx, b + dy]));
      return;
    }
    if (mode === "draw") {
      for (const c of e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) {
        const b = root.current!.getBoundingClientRect(), p: AreaPoint = [Math.max(3, Math.min(w - 3, c.clientX - b.left)), Math.max(3, Math.min(h - 3, c.clientY - b.top))], l = pen.current.at(-1)!;
        if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 3) pen.current.push(p);
      }
      if (area && long(pen.current) > 14) setArea(null);
      const d = round(pen.current, false);
      line.current?.setAttribute("d", d);
      glow.current?.setAttribute("d", d ? `${d}Z` : "");
      return;
    }
    if (e.pointerType === "mouse") setOver(!!area && within(area, x / w, y / h));
  };
  const up = () => {
    if (mode === "draw") {
      const p = pen.current;
      if (long(p) > 110) {
        const raw = even(p), nice = tidy(raw);
        setArea(nice.map(([x, y]) => [x / w, y / h]));
        settle(raw, nice);
        setOver(false);
      } else if (!area) { line.current?.setAttribute("d", ""); glow.current?.setAttribute("d", ""); }
      else if (long(p) <= 14) show(area.map(([x, y]) => [x * w, y * h]));
    }
    pull.current = null;
    setMode("");
  };
  const clear = () => { cancelAnimationFrame(anim.current); anim.current = 0; setArea(null); setOver(false); line.current?.setAttribute("d", ""); glow.current?.setAttribute("d", ""); };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") { clear(); return; }
    if (!area) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const r = Math.min(w, h) * 0.26; setArea(Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2; return [0.5 + (Math.cos(a) * r) / w, 0.5 + (Math.sin(a) * r) / h]; })); } return; }
    const d = ({ ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.03], ArrowDown: [0, 0.03] } as Record<string, [number, number]>)[e.key];
    const s = e.key === "+" || e.key === "=" ? 1.08 : e.key === "-" ? 0.93 : 0;
    if (!d && !s) return;
    e.preventDefault();
    const cx = area.reduce((a, p) => a + p[0], 0) / N, cy = area.reduce((a, p) => a + p[1], 0) / N;
    const n = area.map(([x, y]) => (d ? [x + d[0], y + d[1]] : [cx + (x - cx) * s, cy + (y - cy) * s]) as AreaPoint);
    if (n.every(([x, y]) => x > 0 && x < 1 && y > 0 && y < 1)) setArea(n);
  };

  const n = inside?.length ?? 0;
  const drawing = mode === "draw" && !area;
  return (
    <div ref={root} className={`dra${className ? ` ${className}` : ""}`} style={{ "--dra-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-drawarea" precedence="medium">{CSS}</style>
      <div className="dra-m">{children}</div>
      <svg ref={pad} className="dra-s" data-in={(over && !mode) || undefined} data-pull={mode === "pull" || undefined} tabIndex={0} role="application" aria-label={`${words.hint}. Press Enter for a circle, arrow keys move it, plus and minus change its size, Escape clears it.`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}>
        <path ref={veil} className="dra-o" fill={fade} fillRule="evenodd" style={{ opacity: area ? 1 : 0 }} />
        <path ref={glow} fill={accent} fillOpacity={0.1} />
        <path ref={line} fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={undefined} />
      </svg>
      {w > 0 && places.map((p, i) => {
        const on = inside?.includes(p.id) ?? false;
        return (
          <button key={p.id} type="button" className="dra-h" tabIndex={on ? 0 : -1} aria-hidden={!on || undefined} data-on={on || undefined} data-off={(!!area && !on) || undefined} data-top={(on && top === p.id) || undefined} aria-label={p.label ?? p.tag} style={{ transform: `translate(${p.x * w}px,${p.y * h}px)`, pointerEvents: on ? undefined : "none", zIndex: top === p.id ? undefined : 1 }} onPointerEnter={() => on && point(p.id)} onPointerLeave={() => point(null)} onFocus={() => point(p.id)} onBlur={() => point(null)} onClick={() => onPick?.(p.id)}>
            <i /><b style={{ transitionDelay: on && mode !== "pull" ? `${120 + (i % 9) * 28}ms,${120 + (i % 9) * 28}ms,0s,0s` : undefined }}>{p.tag}</b>
          </button>
        );
      })}
      <div className="dra-b" style={{ opacity: drawing ? 0 : 1, transition: "opacity .2s" }}>
        {area ? <><span aria-live="polite">{n ? <><b>{n}</b> {n === 1 ? words.one : words.many}</> : words.none}</span><button type="button" onClick={clear}>{words.clear}</button></> : <><svg aria-hidden viewBox="0 0 24 24"><path d="M12 4.5c5 0 8.5 2.4 8.5 6s-3.700 6-8.500 6c-1 0-2 0-3-.3M9 16.200c-3.300-.7-5.500-2.900-5.500-5.700 0-2.700 2-4.700 5-5.600M9 16.200c1.200.9 1.300 3.300-.5 4.300" /></svg>{words.hint}</>}
      </div>
    </div>
  );
}
