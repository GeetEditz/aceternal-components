"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer, type ReactNode } from "react";

/*
  Handover: two things that share one stretch of time. Pull the handle between them and one gives its minutes to the other.
  While you hold it you see where the border was, and how much has changed sides. React only.
*/

export type HandoverPart = { title: string; icon?: ReactNode; /** Colour of its words. */ color: string; /** What it stands on. A light tint of the colour if left out. */ ground?: string };

export type HandoverProps = {
  parts: [HandoverPart, HandoverPart];
  /** Words above, a date for example. */
  title?: ReactNode;
  /** When it starts and ends, in minutes after midnight. */
  start: number;
  end: number;
  /** The border between the two. Leave it out and it remembers for itself. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Minutes it moves by, and the least that each keeps. */
  step?: number;
  min?: number;
  unit?: string;
  format?: (minutes: number) => string;
  /** What the handle is, for screen readers. */
  label?: string;
  ink?: string;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.3) * Math.exp(-i * 0.3)).toFixed(4))).join()})`;
const CSS = `
.hdo{container-type:inline-size;position:relative;width:100%;color:var(--ink);font-variant-numeric:tabular-nums;letter-spacing:-.012em;-webkit-user-select:none;user-select:none}
.hdo-h{font-size:14px;line-height:20px;font-weight:540}
.hdo-r{position:relative;height:60px;margin-top:2px}
.hdo-q{position:absolute;top:22px;font-size:12.500px;line-height:16px;font-weight:460;color:color-mix(in srgb,var(--ink) 62%,#0000);translate:-50% 0;transition:opacity .2s}
.hdo-q[data-e="0"]{translate:0 0}.hdo-q[data-e="1"]{translate:-100% 0}
.hdo-q[data-off]{opacity:0}
.hdo-r svg{position:absolute;left:0;bottom:3px;width:100%;height:9px;overflow:visible;stroke:color-mix(in srgb,var(--ink) 24%,#0000)}
.hdo-n{position:absolute;top:22px;left:0;transform:translateX(calc(var(--x)*1px));font-size:12.500px;line-height:16px;font-weight:680}
.hdo-n>span{display:block;translate:-50% 0;transition:transform .45s ${SPRING}}
.hdo-k{position:absolute;left:-1px;bottom:0;width:2px;height:21px;border-radius:1px;background:var(--ink);transform-origin:50% 100%;transform:translateX(calc(var(--x)*1px));transition:height .45s ${SPRING}}
.hdo[data-near] .hdo-n>span{transform:translateY(-4px)}.hdo[data-near] .hdo-k{height:25px}
.hdo[data-pull] .hdo-n>span{transform:translateY(-20px)}.hdo[data-pull] .hdo-k{height:38px}
.hdo-d{position:absolute;left:calc(min(var(--x),var(--o))*1px);width:calc(max(var(--x) - var(--o),var(--o) - var(--x))*1px);top:22px;height:32px;color:var(--w);opacity:0;transition:opacity .25s}
.hdo-d::before{content:"";position:absolute;left:0;right:0;bottom:9px;height:5px;border:solid currentColor;border-width:0 1px;background:linear-gradient(currentColor,currentColor) 0 50%/100% 1px no-repeat;opacity:.75}
.hdo-d b{position:absolute;left:50%;top:0;translate:-50% 0;font-size:12px;line-height:16px;font-weight:640;white-space:nowrap;transition:opacity .15s}
.hdo[data-pull][data-diff] .hdo-d{opacity:1}
.hdo-b{position:relative;height:140px}
.hdo-p{position:absolute;top:0;bottom:0;left:0;width:calc(var(--x)*1px - 1.500px);box-sizing:border-box;padding:16px 0 0 19px;overflow:hidden;border-radius:16px 4px 4px 16px;color:var(--c);background:linear-gradient(color-mix(in srgb,var(--p) 66%,#fff),var(--p));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 11%,#0000),0 5px 10px -7px color-mix(in srgb,var(--c) 42%,#0000)}
.hdo-p+.hdo-p{left:calc(var(--x)*1px + 1.500px);right:0;width:auto;padding-left:25px;border-radius:4px 16px 16px 4px}
.hdo-p h4{display:flex;align-items:center;gap:7px;margin:0;font-size:14.500px;line-height:18px;font-weight:580;white-space:nowrap}
.hdo-p h4 svg{flex:none;width:15px;height:15px;opacity:.85}
.hdo-p p{display:flex;align-items:baseline;gap:5px;margin:12px 0 0;font-size:43px;line-height:44px;font-weight:600;letter-spacing:-.045em}
.hdo-p p small{font-size:14.500px;font-weight:500;letter-spacing:-.01em;opacity:.84}
.hdo-p>span{display:block;margin-top:12px;font-size:13px;line-height:18px;font-weight:480;white-space:nowrap;opacity:.84}
@container (max-width:470px){.hdo-p{padding-left:13px}.hdo-p+.hdo-p{padding-left:20px}.hdo-p h4{font-size:13.500px}.hdo-p h4 svg{display:none}.hdo-p>span{font-size:12px}}
.hdo-o{position:absolute;top:0;bottom:0;left:calc(min(var(--x),var(--o))*1px);width:calc(max(var(--x) - var(--o),var(--o) - var(--x))*1px);overflow:hidden;background:color-mix(in srgb,var(--l) 17%,#0000);opacity:0;transition:opacity .45s;pointer-events:none}
.hdo-o::before{content:"";position:absolute;inset:2px;border-radius:3px;background:color-mix(in srgb,var(--l) 34%,#0000);opacity:0}
.hdo-o[data-t]::before{animation:hdo-t .5s ease-out}
.hdo-o::after{content:"";position:absolute;top:1px;bottom:1px;width:0;border-left:1px dashed color-mix(in srgb,var(--l) 55%,#0000);left:0}
.hdo-o[data-side="0"]::after{left:auto;right:0}
.hdo[data-pull] .hdo-o{opacity:1}
.hdo-g{position:absolute;top:0;bottom:0;left:-22px;width:44px;transform:translateX(calc(var(--x)*1px));cursor:ew-resize;touch-action:none;outline:none}
.hdo-g::before{content:"";position:absolute;left:21px;top:0;bottom:0;width:2px;background:#b9bcc0}
.hdo-g i{position:absolute;left:11px;top:48px;width:22px;height:44px;border-radius:8px;background:linear-gradient(90deg,#eceef0,#fff 38%,#f1f2f4);box-shadow:0 0 0 .75px #00000030,inset 0 0 0 1px #ffffffd9,0 1px 1.500px #00000038,0 4px 8px -1px #00000038;transition:scale .35s ${SPRING},box-shadow .3s}
.hdo-g i::before{content:"";position:absolute;left:6px;top:15.500px;width:10px;height:13px;background:repeating-linear-gradient(90deg,#9ea2a8 0 1.500px,#0000 1.500px 4.250px)}
.hdo[data-pull] .hdo-g i{scale:.95 1.05;box-shadow:0 0 0 .75px #00000033,inset 0 0 0 1px #ffffffd9,0 2px 3px #0000002e,0 9px 15px -2px #0000003d}
.hdo-g:focus-visible i{outline:2.500px solid #2f6bff;outline-offset:3px}
.hdo-c{display:inline-grid;overflow:hidden;overflow:clip;overflow-clip-margin:0;vertical-align:bottom}
.hdo-c>*{grid-area:1/1;white-space:pre}
.hdo-c>.in{animation:hdo-in .34s ${SPRING} backwards}
.hdo-c>.out{animation:hdo-out .2s ease-in forwards}
@keyframes hdo-in{from{transform:translateY(calc(var(--u)*70%));opacity:0;filter:blur(2px)}}
@keyframes hdo-out{to{transform:translateY(calc(var(--u)*-70%));opacity:0;filter:blur(2px)}}
@keyframes hdo-t{0%{opacity:1}}
@media (prefers-reduced-motion:reduce){.hdo *,.hdo *::before{transition:none!important;animation:none!important}.hdo-c>.out{display:none}}
`;

/** Words whose letters turn over where they change. */
function Roll({ text, up }: { text: string; up: boolean }) {
  const [[now, old, n], set] = useState<[string, string, number]>([text, text, 0]);
  if (text !== now) set([text, now, n + 1]);
  return (
    <span aria-hidden style={{ "--u": up ? 1 : -1, whiteSpace: "pre" } as CSSProperties}>
      {[...now].map((c, i) => (old[i] === c || !n ? <span key={i}>{c}</span> : <span key={i} className="hdo-c"><span key={`o${n}`} className="out">{old[i] ?? ""}</span><span key={`i${n}`} className="in">{c}</span></span>))}
    </span>
  );
}
const clock = (m: number) => `${Math.floor(m / 60) % 24}:${String(Math.round(m) % 60).padStart(2, "0")}`;

export function Handover({ parts, title, start, end, value, defaultValue, onChange, step = 5, min = 10, unit = "min", format = clock, label = "Border between the two", ink = "#232427", className, style }: HandoverProps) {
  const first = value ?? defaultValue ?? (start + end) / 2, all = end - start;
  const [own, setOwn] = useState(first), v = value ?? own;
  const [from, setFrom] = useState(first), [up, setUp] = useState(true), [pull, setPull] = useState(false), [near, setNear] = useState(false), [W, setW] = useState(0), [tick, setTick] = useState(0);
  const box = useRef<HTMLDivElement>(null), m = useRef({ x: first, to: first, v: 0, raf: 0, t: 0, w: 1, said: first });

  const paint = () => { const c = m.current; box.current?.style.setProperty("--x", (((c.x - start) / all) * c.w).toFixed(2)); };
  const run = (t: number) => {
    const c = m.current, dt = Math.min(0.032, (t - c.t) / 1000 || 0.016);
    c.t = t;
    for (let i = 0; i < 3; i++) { c.v += ((c.to - c.x) * 420 - c.v * 34) * (dt / 3); c.x += c.v * (dt / 3); }
    if (Math.abs(c.to - c.x) < 0.01 && Math.abs(c.v) < 0.05) { c.x = c.to; c.v = 0; }
    paint();
    c.raf = c.x === c.to ? 0 : requestAnimationFrame(run);
  };
  const slide = (to: number) => {
    const c = m.current;
    c.to = to;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { c.x = to; paint(); } else if (!c.raf) { c.t = performance.now(); c.raf = requestAnimationFrame(run); }
  };
  /** Each keeps at least its minutes, and enough room for its words. */
  const go = (to: number) => {
    const c = m.current, least = Math.max(min, Math.ceil((Math.min(158, c.w * 0.33) / c.w) * all / step) * step), n = Math.max(start + least, Math.min(end - least, start + Math.round((to - start) / step) * step));
    if (n === c.said) return;
    setUp(n > c.said); setTick((k) => k + 1);
    c.said = n;
    if (value === undefined) setOwn(n);
    onChange?.(n);
    slide(n);
  };
  useEffect(() => {
    const el = box.current!, c = m.current;
    const o = new ResizeObserver(() => { c.w = el.clientWidth || 1; setW(c.w); paint(); });
    o.observe(el);
    return () => { o.disconnect(); cancelAnimationFrame(c.raf); c.raf = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, end]);
  useEffect(() => {
    if (value !== undefined && value !== m.current.said) { m.current.said = value; slide(value); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const down = (e: RPointer<HTMLDivElement>) => {
    if (e.button) return;
    const el = e.currentTarget, x0 = e.clientX, at = m.current.to, id = e.pointerId;
    el.setPointerCapture(id);
    el.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    setFrom(at); setPull(true);
    const move = (ev: PointerEvent) => { if (ev.pointerId === id) go(at + ((ev.clientX - x0) / m.current.w) * all); };
    const done = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", done); el.removeEventListener("pointercancel", done);
      setPull(false);
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", done); el.addEventListener("pointercancel", done);
  };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -3 * step, PageUp: 3 * step, Home: -all, End: all }[e.key];
    if (!d) return;
    e.preventDefault(); go(m.current.to + d);
  };

  const diff = Math.abs(v - from), won = v > from ? 0 : 1, px = W / all, every = W && W < 420 ? all / 2 : all / 4;
  const quarters = Array.from({ length: Math.round(all / every) + 1 }, (_, i) => start + i * every), mins = all <= 90 ? 1 : 5;
  const time = (m0: number) => Math.round((m0 - start) * px * 10) / 10;
  const rows: [number, string][] = [[v - start, `${format(start)} – ${format(v)}`], [end - v, `${format(v)} – ${format(end)}`]];
  return (
    <div ref={box} className={className ? `hdo ${className}` : "hdo"} data-pull={pull ? "" : undefined} data-near={near && !pull ? "" : undefined} data-diff={diff ? "" : undefined} style={{ "--ink": ink, "--o": time(from), "--w": parts[won].color, "--l": parts[1 - won as 0 | 1].color, visibility: W ? undefined : "hidden", ...style } as CSSProperties}>
      <style href="handover" precedence="default">{CSS}</style>
      {title ? <div className="hdo-h">{title}</div> : null}
      <div className="hdo-r" aria-hidden>
        {quarters.map((q, i) => <span key={q} className="hdo-q" data-e={i === 0 ? 0 : i === quarters.length - 1 ? 1 : undefined} data-off={(pull ? q * px > Math.min(v, from) * px - 30 && q * px < Math.max(v, from) * px + 30 : Math.abs(q - v) * px < 38) ? "" : undefined} style={{ left: time(q) }}>{format(q)}</span>)}
        <svg>{W ? Array.from({ length: Math.floor(all / mins) + 1 }, (_, i) => { const t = i * mins, h = t % every === 0 ? 8 : t % 5 === 0 ? 5 : 3, x = Math.min(W - 0.5, Math.max(0.5, t * px)); return <line key={i} x1={x} x2={x} y1={9 - h} y2={9} strokeWidth={h === 8 ? 1.3 : 1} opacity={h === 8 ? 1.6 : 1} />; }) : null}</svg>
        <div className="hdo-d"><b style={{ opacity: diff * px > 34 ? 1 : 0 }}>{diff || step} {unit}</b></div>
        <div className="hdo-k" />
        <div className="hdo-n"><span><Roll text={format(v)} up={up} /></span></div>
      </div>
      <div className="hdo-b">
        {parts.map((p, i) => (
          <div key={i} className="hdo-p" role="group" aria-label={`${p.title}, ${rows[i]![0]} ${unit}, ${rows[i]![1]}`} style={{ "--c": p.color, "--p": p.ground ?? `color-mix(in oklch, ${p.color} 14%, #fff)` } as CSSProperties}>
            <h4>{p.icon}{p.title}</h4>
            <p><Roll text={String(rows[i]![0])} up={i ? !up : up} /><small aria-hidden>{unit}</small></p>
            <span><Roll text={rows[i]![1]} up={up} /></span>
          </div>
        ))}
        <div key={tick} className="hdo-o" data-t={tick && pull ? "" : undefined} data-side={v < from ? 0 : 1} style={{ "--l": parts[won].color } as CSSProperties} />
        <div className="hdo-g" role="slider" tabIndex={0} aria-label={label} aria-valuemin={start + min} aria-valuemax={end - min} aria-valuenow={v} aria-valuetext={format(v)} onPointerDown={down} onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} onKeyDown={key}><i /></div>
      </div>
    </div>
  );
}
