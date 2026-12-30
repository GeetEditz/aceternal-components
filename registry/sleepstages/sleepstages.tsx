"use client";

/*
  SleepStages: a night, minute by minute. Move along it to see when you were where. Ask for the totals and the night
  comes apart: every piece slides down its row and joins the others in one bar.

  The idea comes from sleep in Apple Health. This is an independent version, with no code of theirs.
  Self-contained: React only.
*/

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type SleepStage = { id: string; label: string; color: string; /** Time in this stage does not count as sleep. */ awake?: boolean };
export type SleepSpan = { stage: string; /** Minutes this lasted. */ minutes: number };

export type SleepStagesProps = {
  /** The night in order, from going to sleep to getting up. */
  night: SleepSpan[];
  /** The rows, from the top. */
  stages?: SleepStage[];
  /** When the night starts, in minutes after midnight: 1395 is 23:15. */
  start?: number;
  /** What to show. Leave it out and it has its own switch. */
  view?: "night" | "totals";
  defaultView?: "night" | "totals";
  onViewChange?: (view: "night" | "totals") => void;
  /** Goes at the top left, above the time asleep. */
  title?: ReactNode;
  words?: { asleep: string; night: string; totals: string };
  className?: string;
  style?: CSSProperties;
};

const STAGES: SleepStage[] = [
  { id: "awake", label: "Awake", color: "#ff7a2f", awake: true },
  { id: "rem", label: "REM", color: "#f0569b" },
  { id: "light", label: "Light", color: "#9a86ff" },
  { id: "deep", label: "Deep", color: "#3b22c9" },
];

const CSS = `
.slp{position:relative;width:100%;font-family:inherit;color:inherit;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.slp-h{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;min-height:76px}
.slp-h>div:first-child{min-width:0}
.slp-t{font-size:16px;font-weight:600;opacity:.75}
.slp-n{font-size:clamp(34px,6vw,46px);line-height:1.1;font-weight:780;letter-spacing:-.05em;font-variant-numeric:tabular-nums;white-space:nowrap}
.slp-n small{font-size:.5em;font-weight:700;letter-spacing:-.02em;margin:0 .32em 0 .1em}
.slp-w{position:relative;display:flex;padding:4px;border-radius:24px;background:color-mix(in srgb,currentColor 8%,transparent);flex:none}
.slp-w::before{content:"";position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:20px;background:#fff;box-shadow:0 1px 3px rgb(0 0 0/.16);transition:transform .4s cubic-bezier(.3,1.3,.4,1)}
.slp-w[data-v=totals]::before{transform:translateX(100%)}
.slp-w button{all:unset;box-sizing:border-box;position:relative;flex:1;min-width:72px;text-align:center;padding:0 12px;height:40px;font-size:15px;font-weight:650;border-radius:20px;cursor:pointer;transition:color .2s}
.slp-w button[aria-pressed=true]{color:#17132b}
.slp button:focus-visible,.slp-g:focus-visible{outline:3px solid currentColor;outline-offset:2px}
.slp-g{position:relative;margin-top:26px;touch-action:pan-y;border-radius:12px;outline:none}
.slp-g svg{display:block;width:100%;overflow:visible}
.slp-l{all:unset;position:absolute;left:0;display:flex;align-items:center;height:30px;font-size:15px;font-weight:650;cursor:pointer;border-radius:8px;white-space:nowrap}
.slp-l span{margin-left:auto}
.slp-c{position:absolute;top:0;left:0;padding:0 12px;height:34px;display:flex;align-items:center;gap:8px;border-radius:17px;background:#17132b;color:#fff;font-size:15px;font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .16s;box-shadow:0 0 0 1px rgb(255 255 255/.22)}
.slp-c i{width:10px;height:10px;border-radius:50%}
.slp-m{position:absolute;right:0;font-size:16px;font-weight:700;font-variant-numeric:tabular-nums;transition:opacity .3s;height:30px;line-height:30px}
.slp-x{position:absolute;font-size:14px;font-weight:550;opacity:.7;transform:translateX(-50%);font-variant-numeric:tabular-nums;transition:opacity .3s}
@media(prefers-reduced-motion:reduce){.slp *,.slp *::before{transition-duration:.01ms!important}}
`;

const ROW = 82, TOP = 34, BAR = 38, SIDE = 58; // SIDE: room for the names, left of the night
const clock = (m: number) => { const t = ((Math.round(m) % 1440) + 1440) % 1440; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
const long = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} min` : `${Math.round(m)} min`);

export function SleepStages({ night, stages = STAGES, start = 1395, view, defaultView = "night", onViewChange, title, words = { asleep: "Asleep", night: "Night", totals: "Totals" }, className, style }: SleepStagesProps) {
  const id = `slp${useId().replace(/[^\w-]/g, "")}`;
  const [own, setOwn] = useState(defaultView);
  const what = view ?? own;
  const [at, setAt] = useState<number | null>(null);
  const [only, setOnly] = useState<string | null>(null);
  const [wide, setWide] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  const row = (s: string) => stages.findIndex((x) => x.id === s);
  const total = night.reduce((a, s) => a + s.minutes, 0);
  const sum = stages.map((s) => night.reduce((a, n) => a + (n.stage === s.id ? n.minutes : 0), 0));
  const asleep = total - stages.reduce((a, s, i) => a + (s.awake ? sum[i]! : 0), 0);
  const most = Math.max(...sum);
  // Where each piece is in the night, and where it lands in its bar.
  const packed = stages.map(() => 0);
  let t = 0;
  const parts = night.map((n) => { const r = row(n.stage), p = { r, from: t, minutes: n.minutes, pack: packed[r]!, color: stages[r]!.color, first: packed[r] === 0, last: false }; t += n.minutes; packed[r]! += n.minutes; return p; });
  parts.forEach((p) => { p.last = p.pack + p.minutes >= sum[p.r]! - 0.01; });

  const shape = useRef(parts);
  const sp = useRef<{ x: number; v: number }[]>([]);
  const raf = useRef(0);

  useLayoutEffect(() => { shape.current = parts; });
  const paint = useCallback(() => {
    const el = box.current;
    const W = el?.clientWidth ?? 0;
    if (!el || !W) return;
    const rects = el.querySelectorAll<SVGPathElement>("[data-k=bar]"), ties = el.querySelectorAll<SVGPathElement>("[data-k=tie]");
    const list = shape.current;
    const spot = list.map((p, i) => {
      const k = sp.current[i]?.x ?? 0, c = Math.max(0, Math.min(1, k));
      const gap = 1.2 * (1 - c);
      const N = W - SIDE;
      const x = (SIDE + (p.from / total) * N + gap) * (1 - k) + (p.pack / most) * W * k;
      const w = Math.max(3, ((p.minutes / total) * N - gap * 2) * (1 - k) + (p.minutes / most) * W * k + 0.6 * c);
      // On the way, each piece hops a little out of its row.
      const y = TOP + p.r * ROW - Math.sin(c * Math.PI) * 13;
      return { x, w, y, c };
    });
    spot.forEach((s, i) => {
      const p = list[i]!, r = Math.min(10, s.w / 2), rl = p.first ? r : r * (1 - s.c), rr = p.last ? r : r * (1 - s.c);
      const { x, y, w } = s, h = BAR;
      rects[i]?.setAttribute("d", `M${x + rl} ${y}H${x + w - rr}q${rr} 0 ${rr} ${rr}V${y + h - rr}q0 ${rr} ${-rr} ${rr}H${x + rl}q${-rl} 0 ${-rl} ${-rl}V${y + rl}q0 ${-rl} ${rl} ${-rl}Z`);
      const n = spot[i + 1];
      const tie = ties[i];
      if (!n || !tie) return;
      const downwards = n.y > y, xx = x + w + (n.x - x - w) / 2;
      const a = downwards ? y + h - 11 : y + 11, b = downwards ? n.y + 11 : n.y + h - 11;
      tie.setAttribute("d", `M${xx} ${a}V${b}`);
      tie.style.opacity = String(Math.max(0, 1 - Math.max(s.c, n.c) * 3));
    });
  }, [most, total]);

  const seen = useRef(false);
  useEffect(() => {
    const goal = what === "totals" ? 1 : 0, n = shape.current.length;
    if (sp.current.length !== n) sp.current = Array.from({ length: n }, () => ({ x: goal, v: 0 }));
    if (!seen.current || matchMedia("(prefers-reduced-motion: reduce)").matches) { seen.current = true; sp.current.forEach((s) => { s.x = goal; s.v = 0; }); paint(); return; }
    const t0 = performance.now();
    let last = t0;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      let busy = false;
      sp.current.forEach((s, i) => {
        if (now - t0 < i * 16) { busy = true; return; }
        for (let k = 0; k < 8; k++) { s.v += (190 * (goal - s.x) - 23 * s.v) * (dt / 8); s.x += s.v * (dt / 8); }
        if (Math.abs(goal - s.x) + Math.abs(s.v) > 0.001) busy = true; else { s.x = goal; s.v = 0; }
      });
      paint();
      if (busy) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [what, paint]);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => { setWide(box.current?.clientWidth ?? 0); paint(); });
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, [paint]);
  useLayoutEffect(paint, [paint, night, wide]);

  const to = (v: "night" | "totals") => { if (view === undefined) setOwn(v); setAt(null); onViewChange?.(v); };
  const move = (e: PointerEvent) => { if (what !== "night") return; const b = box.current!.getBoundingClientRect(); setAt(Math.max(0, Math.min(total - 0.01, ((e.clientX - b.left - SIDE) / (b.width - SIDE)) * total))); };
  const key = (e: KeyboardEvent) => {
    if (what !== "night" || e.target !== e.currentTarget) return;
    const d = ({ ArrowRight: 5, ArrowLeft: -5, PageUp: 30, PageDown: -30 } as Record<string, number>)[e.key];
    if (e.key === "Escape") setAt(null);
    if (!d) return;
    e.preventDefault();
    setAt(Math.max(0, Math.min(total - 0.01, (at ?? 0) + d)));
  };
  const here = at === null ? -1 : parts.findIndex((p) => at >= p.from && at < p.from + p.minutes);
  const now = here >= 0 ? stages[parts[here]!.r]! : null;
  const n = now ? parts[here]!.minutes : only ? sum[row(only)]! : asleep;
  const bottom = TOP + stages.length * ROW;
  const along = (m: number) => SIDE + (m / total) * Math.max(0, wide - SIDE);
  const hours: number[] = [];
  const every = wide < 460 ? 120 : 60;
  for (let h = Math.ceil(start / every) * every; h <= start + total; h += every) if (h - start > 12 && start + total - h > 12) hours.push(h);

  return (
    <div className={`slp${className ? ` ${className}` : ""}`} style={style}>
      <style href="aceternal-sleepstages" precedence="medium">{CSS}</style>
      <div className="slp-h">
        <div>
          <div className="slp-t">{now ? `${now.label}, ${clock(start + parts[here]!.from)} to ${clock(start + parts[here]!.from + parts[here]!.minutes)}` : only ? stages[row(only)]!.label : (title ?? words.asleep)}</div>
          <div className="slp-n">{n >= 60 && <>{Math.floor(n / 60)}<small>h</small></>}{Math.round(n % 60)}<small>min</small></div>
        </div>
        {view === undefined && (
          <div className="slp-w" data-v={what}>
            <button type="button" aria-pressed={what === "night"} onClick={() => to("night")}>{words.night}</button>
            <button type="button" aria-pressed={what === "totals"} onClick={() => to("totals")}>{words.totals}</button>
          </div>
        )}
      </div>
      <div ref={box} className="slp-g" tabIndex={what === "night" ? 0 : -1} role="slider" aria-label={words.night} aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.round(at ?? 0)} aria-valuetext={now ? `${clock(start + at!)}, ${now.label}` : `${clock(start)} to ${clock(start + total)}, ${long(asleep)} asleep`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)} style={{ height: bottom + 22 }}>
        <svg aria-hidden height={bottom + 4}>
          <defs>
            {parts.slice(0, -1).map((p, i) => { const q = parts[i + 1]!, up = q.r < p.r; return (
              <linearGradient key={i} id={`${id}-${i}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={TOP + Math.min(p.r, q.r) * ROW + BAR} y2={TOP + Math.max(p.r, q.r) * ROW}>
                <stop offset="0" stopColor={up ? q.color : p.color} /><stop offset="1" stopColor={up ? p.color : q.color} />
              </linearGradient>
            ); })}
          </defs>
          {stages.map((s, i) => <line key={s.id} x1="0" x2="100%" y1={TOP + i * ROW + BAR + 6} y2={TOP + i * ROW + BAR + 6} stroke="currentColor" strokeOpacity=".1" />)}
          <line x1={along(at ?? 0)} x2={along(at ?? 0)} y1={0} y2={bottom - 10} stroke="currentColor" strokeWidth={2} style={{ opacity: at === null ? 0 : 1, transition: "opacity .16s" }} />
          {parts.slice(0, -1).map((p, i) => <path key={i} data-k="tie" fill="none" stroke={`url(#${id}-${i})`} strokeWidth={2.5} strokeOpacity={here >= 0 || only ? 0.2 : 0.75} style={{ transition: "stroke-opacity .2s" }} />)}
          {parts.map((p, i) => <path key={i} data-k="bar" fill={p.color} fillOpacity={here >= 0 ? (i === here ? 1 : 0.28) : only && stages[p.r]!.id !== only ? 0.2 : 1} style={{ transition: "fill-opacity .2s" }} />)}
        </svg>
        {stages.map((s, i) => (
          <div key={s.id}>
            <button type="button" className="slp-l" style={{ top: TOP + i * ROW - 32 }} aria-pressed={only === s.id} aria-label={`${s.label}, ${long(sum[i]!)}`} onPointerMove={(e) => { e.stopPropagation(); setAt(null); }} onClick={() => setOnly(only === s.id ? null : s.id)}>{s.label}</button>
            <div className="slp-m" aria-hidden style={{ top: TOP + i * ROW - 32, opacity: what === "totals" ? 1 : 0 }}>{long(sum[i]!)}</div>
          </div>
        ))}
        {hours.map((h) => <span key={h} className="slp-x" aria-hidden style={{ left: along(h - start), visibility: wide ? undefined : "hidden", top: bottom, opacity: what === "night" ? undefined : 0 }}>{clock(h)}</span>)}
        <div className="slp-c" aria-hidden style={{ opacity: now ? 1 : 0, transform: `translate(${Math.max(0, Math.min(wide - 118, along(at ?? 0) - 58))}px,-24px)` }}><i style={{ background: now?.color }} />{clock(start + (at ?? 0))}</div>
      </div>
    </div>
  );
}
