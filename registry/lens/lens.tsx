"use client";

/*
  Lens: a camera's zoom. The row of lenses is there for a tap; pull it sideways and it opens into a wheel you can turn
  as finely as you like. Take the picture and it drops into the corner.

  The idea comes from the Camera app on the iPhone. This is an independent version, with no code of theirs.
  Self-contained: React only.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type LensStop = { value: number; /** Under the number on the wheel, such as "24 mm". */ note?: string };

export type LensProps = {
  /** What the camera sees, at its widest. A drawing in SVG stays sharp however far you go in. */
  children: ReactNode;
  /** The lenses. The first is the widest. */
  stops?: LensStop[];
  /** The furthest the wheel goes. */
  max?: number;
  /** How far in. Leave it out and the camera remembers. */
  zoom?: number;
  defaultZoom?: number;
  /** Called while the zoom changes. */
  onZoomChange?: (zoom: number) => void;
  /** Called with the zoom when a picture is taken. */
  onShoot?: (zoom: number) => void;
  /** The point the camera zooms in on, from 0 to 1 across and down. */
  focus?: [number, number];
  /** Colour of the chosen lens. */
  accent?: string;
  /** Used for screen readers. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const STOPS: LensStop[] = [{ value: 0.5, note: "13 mm" }, { value: 1, note: "24 mm" }, { value: 2, note: "48 mm" }, { value: 5, note: "120 mm" }];
const DEG = 19; // of the wheel, for each doubling

const CSS = `
.lns{position:relative;width:100%;max-width:420px;background:#000;color:#fff;border-radius:44px;overflow:hidden;font-family:inherit;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;isolation:isolate}
.lns button{all:unset;box-sizing:border-box;cursor:pointer}
.lns-v{position:relative;aspect-ratio:3/4;overflow:hidden;touch-action:pan-y}
.lns-p{position:absolute;inset:0}
.lns-p>*{width:100%;height:100%;display:block;object-fit:cover}
.lns-w{position:absolute;inset:auto 0 0;height:190px;touch-action:none;cursor:grab;outline:none;pointer-events:none}
.lns-w:active{cursor:grabbing}
.lns-w svg{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
.lns-d{opacity:0;transform:translateY(56px) scale(.86);transform-origin:50% 100%;transition:opacity .22s,transform .42s cubic-bezier(.3,1.25,.4,1)}
.lns[data-dial] .lns-d{opacity:1;transform:none}
.lns[data-dial] .lns-w{pointer-events:auto}
.lns-r{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;height:52px;padding:0 6px;border-radius:26px;background:rgb(0 0 0/.34);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);touch-action:none;pointer-events:auto;cursor:grab;transition:opacity .18s,transform .3s cubic-bezier(.3,1,.4,1)}
.lns[data-dial] .lns-r{opacity:0;transform:translateX(-50%) scale(1.5);pointer-events:none}
.lns .lns-r button{width:40px;height:44px;display:grid;place-items:center;font-size:14px;font-weight:650;font-variant-numeric:tabular-nums;border-radius:22px;position:relative}
.lns-r button::before{content:"";position:absolute;width:32px;height:32px;left:50%;top:50%;margin:-16px;border-radius:50%;background:rgb(0 0 0/.5);transition:transform .35s cubic-bezier(.3,1.5,.5,1)}
.lns-r button[aria-pressed=true]{color:var(--lns-a);font-size:15px;font-weight:700}
.lns-r button[aria-pressed=true]::before{transform:scale(1.26)}
.lns-r span{position:relative}
.lns-n{position:absolute;left:50%;transform:translateX(-50%);bottom:140px;height:42px;line-height:42px;padding:0 14px;border-radius:21px;background:rgb(0 0 0/.55);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);font-size:26px;font-weight:750;letter-spacing:-.04em;font-variant-numeric:tabular-nums;pointer-events:none}
.lns :focus-visible{outline:3px solid var(--lns-a);outline-offset:2px}
.lns-w:focus-visible{outline-offset:-6px;border-radius:30px}
.lns-b{height:128px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 26px}
.lns button.lns-s{width:76px;height:76px;border-radius:50%;border:4px solid #fff;padding:4px;display:grid}
.lns-s::before{content:"";border-radius:50%;background:#fff;transition:transform .16s}
.lns-s:active::before{transform:scale(.86)}
.lns-t{position:relative;width:56px;height:56px;border-radius:14px;background:#1c1c1e}
.lns-x{position:absolute;left:0;top:0;overflow:hidden;transform-origin:0 0;border-radius:14px;box-shadow:0 0 0 1px rgb(255 255 255/.14)}
.lns-m{justify-self:end;font-size:15px;font-weight:600;color:#c9c9ce;font-variant-numeric:tabular-nums}
.lns-f{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}
@media(prefers-reduced-motion:reduce){.lns *,.lns *::before{transition-duration:.01ms!important}}
`;

const log = Math.log2;
const show = (z: number) => { const s = z.toFixed(1); return (s.endsWith(".0") ? s.slice(0, -2) : s).replace(/^0/, ""); };

type Shot = { id: number; zoom: number; w: number; h: number };

export function Lens({ children, stops = STOPS, max = 10, zoom, defaultZoom = 1, onZoomChange, onShoot, focus = [0.5, 0.5], accent = "#ffd60a", label = "Zoom", className, style }: LensProps) {
  const min = stops[0]!.value;
  const [own, setOwn] = useState(zoom ?? defaultZoom);
  const z = zoom ?? own;
  const [dial, setDial] = useState(false);
  const [shots, setShots] = useState<Shot[]>([]);
  const root = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null), pic = useRef<HTMLDivElement>(null), ring = useRef<SVGGElement>(null), wheel = useRef<HTMLDivElement>(null), flash = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(420);
  const now = useRef({ x: log(z), v: 0, to: log(z), raf: 0, last: 0 });
  const hand = useRef<{ id: number; x: number; from: number; on: boolean } | null>(null);
  const fingers = useRef(new Map<number, [number, number]>());
  const pinch = useRef<{ d: number; from: number } | null>(null);
  const timer = useRef(0);
  const skip = useRef(false);
  const [fx, fy] = focus;

  const paint = useCallback(() => {
    const x = now.current.x;
    if (pic.current) pic.current.style.transform = `scale(${(2 ** x / min).toFixed(4)})`;
    ring.current?.setAttribute("transform", `rotate(${(-(x - log(min)) * DEG).toFixed(3)})`);
  }, [min]);

  const run = useCallback(() => {
    const s = now.current;
    if (s.raf) return;
    s.last = performance.now();
    const tick = (t: number) => {
      let left = Math.min(0.05, (t - s.last) / 1000);
      s.last = t;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { s.x = s.to; s.v = 0; }
      for (; left > 0; left -= 0.004) { s.v += (260 * (s.to - s.x) - 30 * s.v) * 0.004; s.x += s.v * 0.004; }
      paint();
      if (Math.abs(s.to - s.x) + Math.abs(s.v) > 0.0004) s.raf = requestAnimationFrame(tick);
      else { s.x = s.to; s.v = 0; s.raf = 0; paint(); }
    };
    s.raf = requestAnimationFrame(tick);
  }, [paint]);

  useEffect(() => { now.current.to = log(z); run(); }, [z, run]);
  useEffect(() => {
    paint();
    const s = now.current;
    const ro = new ResizeObserver(() => setWide(view.current?.clientWidth ?? 420));
    ro.observe(view.current!);
    return () => { ro.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; clearTimeout(timer.current); };
  }, [paint]);

  const set = (v: number) => { const n = Math.max(min, Math.min(max, v)); if (zoom === undefined) setOwn(n); onZoomChange?.(n); };
  // The wheel holds on to a lens for a moment as it goes by.
  const sticky = (x: number) => { for (const s of stops) if (Math.abs(x - log(s.value)) < 0.045) return s.value; return Math.round(2 ** x * 100) / 100; };
  const rest = (ms: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setDial(false), ms); };

  const R = Math.max(300, wide * 0.92);
  const down = (e: PointerEvent) => { if (e.button) return; skip.current = false; hand.current = { id: e.pointerId, x: e.clientX, from: log(z), on: dial }; clearTimeout(timer.current); };
  useEffect(() => {
    const move = (e: globalThis.PointerEvent) => {
      const h = hand.current;
      if (!h || h.id !== e.pointerId) return;
      const dx = e.clientX - h.x;
      if (!h.on) { if (Math.abs(dx) < 5) return; h.on = true; h.x = e.clientX; setDial(true); return; }
      skip.current = true;
      set(sticky(Math.max(log(min), Math.min(log(max), h.from - ((dx / R) * 180) / Math.PI / DEG))));
    };
    const up = (e: globalThis.PointerEvent) => { if (hand.current?.id !== e.pointerId) return; const on = hand.current.on; hand.current = null; if (on) rest(900); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  });

  // Two fingers on the picture, or a pinch on a trackpad.
  const spread = () => { const [a, b] = [...fingers.current.values()]; return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; };
  const touch = (e: PointerEvent) => {
    if (e.type === "pointerdown") { fingers.current.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.current.size === 2) pinch.current = { d: spread(), from: z }; return; }
    if (e.type === "pointermove") { if (!fingers.current.has(e.pointerId)) return; fingers.current.set(e.pointerId, [e.clientX, e.clientY]); if (pinch.current?.d) { setDial(true); set((pinch.current.from * spread()) / pinch.current.d); } return; }
    fingers.current.delete(e.pointerId);
    if (pinch.current) { pinch.current = null; rest(900); }
  };
  useEffect(() => {
    const el = view.current!;
    const w = (e: WheelEvent) => { if (!e.ctrlKey) return; e.preventDefault(); setDial(true); set(2 ** (now.current.to - e.deltaY * 0.012)); rest(900); };
    el.addEventListener("wheel", w, { passive: false });
    return () => el.removeEventListener("wheel", w);
  });

  const key = (e: KeyboardEvent) => {
    const by: Record<string, number> = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 0.5, PageDown: -0.5 };
    const k = e.key === "Home" ? min : e.key === "End" ? max : by[e.key] ? 2 ** (log(z) + by[e.key]!) : 0;
    if (!k) return;
    e.preventDefault();
    set(sticky(log(k)) === z ? k : sticky(log(k)));
  };

  const shoot = () => {
    const v = view.current!;
    flash.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out" });
    setShots((s) => [...s.slice(-1), { id: (s.at(-1)?.id ?? 0) + 1, zoom: z, w: v.clientWidth, h: v.clientHeight }]);
    onShoot?.(z);
  };

  // The lens in use is the last one you have passed.
  const using = stops.reduce((a, s, i) => (z >= s.value - 0.001 ? i : a), 0);
  const cy = R + 62;
  const span = log(max) - log(min);
  const ticks = Math.round(span * 10);

  return (
    <div ref={root} className={`lns${className ? ` ${className}` : ""}`} data-dial={dial || undefined} style={{ "--lns-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-lens" precedence="medium">{CSS}</style>
      <div ref={view} className="lns-v" onPointerDown={touch} onPointerMove={touch} onPointerUp={touch} onPointerCancel={touch} onPointerLeave={touch}>
        <div ref={pic} className="lns-p" style={{ transformOrigin: `${fx * 100}% ${fy * 100}%` }}>{children}</div>
        <div ref={flash} className="lns-f" />
        <div ref={wheel} className="lns-w lns-d" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={Math.round(z * 100) / 100} aria-valuetext={`${show(z)} times`} onPointerDown={(e) => { e.stopPropagation(); down(e); }} onKeyDown={key} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) { clearTimeout(timer.current); setDial(true); } }} onBlur={() => setDial(false)}>
          <div className="lns-n" style={{ color: accent }}>{show(z)}×</div>
          <svg aria-hidden viewBox={`${-wide / 2} 0 ${wide} 190`}>
            <circle cx={0} cy={cy} r={R} fill="rgb(0 0 0/.5)" />
            <g transform={`translate(0 ${cy})`}>
              <g ref={ring}>
                {Array.from({ length: ticks + 1 }, (_, i) => <line key={i} y1={-R + 9} y2={-R + 17} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.5} strokeLinecap="round" transform={`rotate(${(i / 10) * DEG})`} />)}
                {[...stops, ...(stops.some((s) => s.value === max) ? [] : [{ value: max, note: undefined }])].map((s) => (
                  <g key={s.value} transform={`rotate(${(log(s.value) - log(min)) * DEG})`} textAnchor="middle">
                    <line y1={-R + 9} y2={-R + 23} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
                    <text y={-R + 48} fill="#fff" fontSize={18} fontWeight={700}>{show(s.value)}</text>
                    {s.note && <text y={-R + 68} fill="#fff" fillOpacity={0.75} fontSize={14} fontWeight={550}>{s.note}</text>}
                  </g>
                ))}
              </g>
            </g>
            <path d="M-7 53h14l-7 12z" fill={accent} stroke={accent} strokeWidth={2} strokeLinejoin="round" />
          </svg>
        </div>
        <div className="lns-r" role="group" aria-label={label} onPointerDown={(e) => { e.stopPropagation(); down(e); }}>
          {stops.map((s, i) => (
            <button key={s.value} type="button" aria-pressed={i === using} aria-label={`${show(s.value)} times`} onClick={() => { if (skip.current) { skip.current = false; return; } set(s.value); }}>
              <span>{i === using ? `${show(z)}×` : show(s.value)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="lns-b">
        <div className="lns-t" role="img" aria-label={shots.length ? `Last picture, at ${show(shots.at(-1)!.zoom)} times` : "No pictures yet"}>
          {shots.map((s) => <Taken key={s.id} shot={s} min={min} fx={fx} fy={fy}>{children}</Taken>)}
        </div>
        <button type="button" className="lns-s" aria-label="Take a picture" onClick={shoot} />
        <span className="lns-m">{stops[using]!.note}</span>
      </div>
    </div>
  );
}

/** A picture on its way from the finder into the corner. */
function Taken({ shot, min, fx, fy, children }: { shot: Shot; min: number; fx: number; fy: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const side = Math.min(shot.w, shot.h), k = 56 / side;
  const cut = `inset(${(shot.h - side) / 2}px ${(shot.w - side) / 2}px round ${14 / k}px)`;
  const end = `translate(${(-(shot.w - side) / 2) * k}px,${(-(shot.h - side) / 2) * k}px) scale(${k})`;
  useEffect(() => {
    const n = el.current!, from = n.parentElement!.getBoundingClientRect(), view = n.closest(".lns")!.querySelector(".lns-v")!.getBoundingClientRect();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    n.animate([
      { transform: `translate(${view.left - from.left}px,${view.top - from.top}px) scale(1)`, clipPath: "inset(0px 0px round 0px)" },
      { transform: end, clipPath: cut },
    ], { duration: 560, delay: 60, fill: "backwards", easing: "cubic-bezier(.3,1.12,.35,1)" });
  }, [end, cut]);
  return (
    <div ref={el} aria-hidden className="lns-x" style={{ width: shot.w, height: shot.h, transform: end, clipPath: cut }}>
      <div className="lns-p" style={{ transform: `scale(${shot.zoom / min})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}>{children}</div>
    </div>
  );
}
