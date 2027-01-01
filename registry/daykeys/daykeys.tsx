"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer } from "react";

/*
  DayKeys: a row of days to run through with a thumb. Every day is a key in a slot, and the one under the pointer grows,
  lights up and glows. Press the lit one and it slides down its slot: that day is taken. React only.
*/

export type DayKeysProps = {
  /** The day under the pointer. Leave it out and it starts at today and remembers for itself. */
  value?: Date;
  defaultValue?: Date;
  onChange?: (day: Date) => void;
  /** Days that are taken, as "2027-01-31". Leave it out and the row remembers for itself. */
  taken?: string[];
  defaultTaken?: string[];
  onTakenChange?: (days: string[]) => void;
  /** Language of the letters, such as "en-GB" or "de". */
  locale?: string;
  /** Height of the lit slot, in px. Everything else follows. */
  size?: number;
  /** Colour of the lit key. */
  accent?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
/** All lengths are in --u, of which the lit slot is 428 high. */
const u = (n: number) => `calc(var(--u)*${n})`;
/** From key to key, how much more room the lit one takes, and the size of the others. */
const STEP = 297, MORE = 28, SMALL = 0.82;
const CSS = `
.dyk{position:relative;width:100%;height:${u(770)};overflow:hidden;cursor:grab;outline:none;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;-webkit-mask:linear-gradient(90deg,#0000,#000 16% 84%,#0000);mask:linear-gradient(90deg,#0000,#000 16% 84%,#0000)}
.dyk:active{cursor:grabbing}
.dyk i{display:block;position:absolute;font-style:normal}
.dyk-a{left:50%;top:0;width:${u(27)};height:${u(24)};margin-left:${u(-13.5)};background:linear-gradient(#363636,#4b4b4b);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0}
.dyk-d{position:absolute;left:50%;top:0;width:${u(301)};height:100%;margin-left:${u(-150.5)};will-change:transform}
.dyk-w{position:absolute;left:0;right:0;top:${u(82)};text-align:center;font-size:${u(37)};line-height:${u(56)};font-weight:480;color:#cdc8c8}
.dyk-k{position:absolute;left:0;top:${u(165)};width:100%;height:${u(428)};padding:0;border:0;background:none;color:inherit;font:inherit;cursor:inherit;outline:none;transform-origin:50% 0;transform:scale(calc(${SMALL} + ${1 - SMALL}*var(--c,0)))}
.dyk .dyk-h{left:50%;top:${u(150)};width:${u(560)};height:${u(560)};margin:${u(-280)};border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--accent) 15%,#0000) 46%,color-mix(in srgb,var(--accent) 4%,#0000) 74%,#0000);opacity:var(--c,0)}
.dyk-b{inset:0;border-radius:${u(151)}}
.dyk-b1{background:#f9f9f9;box-shadow:0 0 0 max(.5px,${u(1.5)}) #ededed,0 ${u(40)} ${u(56)} ${u(-16)} #0000000d}
.dyk-b2{background:#fff;box-shadow:0 0 0 max(.5px,${u(1.5)}) #e2e2e4,0 ${u(26)} ${u(40)} ${u(-6)} #0000000a,0 ${u(96)} ${u(90)} ${u(-20)} #0000000d;opacity:var(--c,0)}
.dyk-o{position:absolute;left:${u(23)};top:${u(23)};width:${u(255)};height:${u(255)};transition:transform .5s ${SPRING}}
.dyk-k[data-in] .dyk-o{transform:translateY(${u(127)})}
.dyk-o i{border-radius:50%}
.dyk .dyk-q{inset:0;background:#fbfbfb;box-shadow:0 0 0 max(.5px,${u(1.5)}) #ececec,0 ${u(44)} ${u(40)} ${u(-26)} #00000012}
.dyk-r1{inset:0;background:linear-gradient(#e6e6e600 6%,#e6e6e6 50%,#e6e6e600 94%)}
.dyk-r2{inset:0;background:linear-gradient(color-mix(in srgb,var(--accent) 6%,#0000) 4%,var(--accent) 50%,color-mix(in srgb,var(--accent) 6%,#0000) 96%);opacity:var(--c,0)}
.dyk-e1{inset:${u(9)};background:#fafafa;box-shadow:inset 0 0 0 max(.5px,${u(1.5)}) #efefef}
.dyk-e2{inset:${u(9)};background:linear-gradient(var(--accent),color-mix(in srgb,var(--accent) 71%,#fff));box-shadow:inset 0 0 0 max(.5px,${u(1.5)}) color-mix(in srgb,var(--accent) 82%,#000a);opacity:var(--c,0);transition:filter .15s}
.dyk-n{position:absolute;inset:0;display:grid;place-items:center;font-size:${u(99)};font-weight:500;line-height:1;letter-spacing:-.02em;transition:scale .25s ${SPRING}}
.dyk-n span{grid-area:1/1}
.dyk-n1{color:#e2e2e2;opacity:calc(1 - var(--c,0))}
.dyk-n2{color:#fff;opacity:var(--c,0)}
.dyk-k:active .dyk-n{scale:.95}
.dyk-k[data-at]:active .dyk-e2{filter:brightness(.93)}
.dyk-k:focus-visible .dyk-b2{outline:2px solid var(--accent);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.dyk *{transition-duration:.01s!important}}
`;

const Cut = ({ id, depth, dark, light }: { id: string; depth: number; dark: string; light: number }) => (
  <filter id={id} x="-15%" y="-15%" width="130%" height="140%" colorInterpolationFilters="sRGB">
    <feOffset in="SourceAlpha" dy={depth * 0.8} result="low" /><feFlood floodColor="#fff" floodOpacity={light} /><feComposite in2="low" operator="in" result="light" />
    <feComponentTransfer in="SourceAlpha"><feFuncA type="table" tableValues="1 0" /></feComponentTransfer><feGaussianBlur stdDeviation={depth * 0.45} /><feOffset dy={depth} result="edge" />
    <feFlood floodColor={dark} /><feComposite in2="edge" operator="in" /><feComposite in2="SourceAlpha" operator="in" result="shade" />
    <feMerge><feMergeNode in="light" /><feMergeNode in="SourceGraphic" /><feMergeNode in="shade" /></feMerge>
  </filter>
);

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;
const two = (n: number) => String(n).padStart(2, "0");
const name = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
/** Days are counted from a fixed one, without clocks and summer time. */
const count = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const date = (n: number) => { const d = new Date(n * 864e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };

export function DayKeys({ value, defaultValue, onChange, taken, defaultTaken, onTakenChange, locale = "en-GB", size = 150, accent = "#d40205", label = "Day", className, style }: DayKeysProps) {
  const id = useId().replace(/\W/g, "");
  const box = useRef<HTMLDivElement>(null), tip = useRef<HTMLElement>(null);
  const k = size / 428;
  const [mid, setMid] = useState<number | null>(null);
  const [side, setSide] = useState(3);
  const [own, setOwn] = useState(defaultTaken ?? []);
  const list = taken ?? own;
  const s = useRef({ x: 0, v: 0, to: 0, held: false, raf: 0, last: 0, lean: 0, said: 0, moved: false });
  const say = useRef(onChange);
  useEffect(() => { say.current = onChange; });

  const draw = () => {
    const q = s.current;
    for (const el of box.current?.querySelectorAll<HTMLElement>(".dyk-d") ?? []) {
      const d = +el.dataset.n! - q.x, near = Math.max(-1, Math.min(1, d));
      el.style.transform = `translateX(${((d * STEP + near * MORE) * k).toFixed(2)}px)`;
      // Smooth at both ends, so that a key does not snap into its light.
      const c = 1 - Math.abs(near);
      el.style.setProperty("--c", (c * c * (3 - 2 * c)).toFixed(4));
      el.style.zIndex = c > 0.5 ? "1" : "0";
    }
    if (tip.current) tip.current.style.transform = `rotate(${q.lean.toFixed(2)}deg)`;
  };
  const wake = () => {
    const q = s.current;
    if (q.raf) return;
    q.last = performance.now();
    const step = (t: number) => {
      const dt = Math.min(0.033, (t - q.last) / 1000 || 0.016), was = q.x;
      q.last = t;
      if (!q.held) {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) { q.x = q.to; q.v = 0; }
        for (let i = 0; i < 4; i++) { q.v += ((q.to - q.x) * 150 - q.v * 23) * (dt / 4); q.x += q.v * (dt / 4); }
      }
      // The pointer is a leaf on a ratchet: each key bends it on its way past.
      const near = Math.round(q.x), want = Math.abs(q.x - was) / dt > 0.25 ? (q.x - near) * -52 : 0;
      q.lean += (want - q.lean) * (1 - Math.exp(-dt * 26));
      if (near !== q.said) { q.said = near; setMid(near); }
      const rest = !q.held && Math.abs(q.to - q.x) < 0.0008 && Math.abs(q.v) < 0.004 && Math.abs(q.lean) < 0.05;
      if (rest) { q.x = q.to; q.v = q.lean = 0; }
      draw();
      q.raf = rest ? 0 : requestAnimationFrame(step);
    };
    q.raf = requestAnimationFrame(step);
  };
  const go = (n: number, tell = true) => { const q = s.current; if (q.to !== n) { q.to = n; if (tell) say.current?.(date(n)); } wake(); };

  // Which day it is only the browser knows, so the keys come with it.
  const want = value ? count(value) : null;
  useEffect(() => {
    const q = s.current;
    if (!q.said) { q.x = q.to = q.said = want ?? count(defaultValue ?? new Date()); setMid(q.said); }
    else if (want !== null && !q.held) go(want, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [want]);
  useEffect(() => {
    const el = box.current!, o = new ResizeObserver(() => setSide(Math.min(12, Math.ceil(el.clientWidth / 2 / (STEP * k)) + 1)));
    o.observe(el);
    const q = s.current;
    return () => { o.disconnect(); cancelAnimationFrame(q.raf); q.raf = 0; };
  }, [k]);
  useBefore(draw);

  // A trackpad moves it sideways.
  const turn = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => {
    let t = 0;
    turn.current = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const q = s.current;
      q.held = true; q.v = 0; q.x += e.deltaX / (STEP * k); wake();
      clearTimeout(t);
      t = window.setTimeout(() => { q.held = false; go(Math.round(q.x)); }, 90);
    };
  });
  useEffect(() => {
    const el = box.current!, f = (e: WheelEvent) => turn.current(e);
    el.addEventListener("wheel", f, { passive: false });
    return () => el.removeEventListener("wheel", f);
  }, []);

  const down = (e: RPointer<HTMLDivElement>) => {
    if (e.button) return;
    const q = s.current, el = e.currentTarget, x0 = e.clientX, pid = e.pointerId;
    let from = q.x, px = x0, pt = e.timeStamp, v = 0;
    q.moved = false;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== pid) return;
      if (!q.moved) { if (Math.abs(m.clientX - x0) < 5) return; q.moved = q.held = true; q.v = 0; from = q.x + (m.clientX - x0) / (STEP * k); el.setPointerCapture(pid); }
      const dt = Math.max(1, m.timeStamp - pt);
      v = v * 0.6 + (-(m.clientX - px) / (STEP * k) / dt) * 400;
      px = m.clientX; pt = m.timeStamp;
      q.x = from - (m.clientX - x0) / (STEP * k);
      wake();
    };
    const up = (m: PointerEvent) => {
      if (m.pointerId !== pid) return;
      for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]] as const) removeEventListener(n, f);
      if (!q.moved) return;
      q.held = false;
      q.v = m.timeStamp - pt > 80 ? 0 : Math.max(-40, Math.min(40, v));
      go(Math.round(q.x + q.v * 0.17));
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const press = (n: number) => {
    const q = s.current;
    if (q.moved) { q.moved = false; return; }
    if (n !== q.to) return go(n);
    const d = name(date(n)), all = list.includes(d) ? list.filter((x) => x !== d) : [...list, d].sort();
    setOwn(all);
    onTakenChange?.(all);
  };
  const focus = useRef(false);
  const key = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7, PageDown: 28, PageUp: -28 }[e.key];
    if (!by) return;
    e.preventDefault();
    focus.current = !!box.current?.contains(document.activeElement);
    s.current.moved = false;
    go(s.current.to + by);
  };
  // The focus stays with the lit key.
  useEffect(() => { if (focus.current && mid === s.current.to) { focus.current = false; box.current?.querySelector<HTMLElement>("[data-at]")?.focus({ preventScroll: true }); } }, [mid]);

  return (
    <div ref={box} role="group" aria-label={label} className={className ? `dyk ${className}` : "dyk"} onPointerDown={down} onKeyDown={key} onDragStart={(e) => e.preventDefault()} style={{ "--u": `${k}px`, "--accent": accent, ...style } as CSSProperties}>
      <style href="daykeys" precedence="default">{CSS}</style>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden><Cut id={`${id}w`} depth={Math.max(0.5, 2.4 * k)} dark="#8f8a8a" light={0.9} /><Cut id={`${id}n`} depth={Math.max(0.6, 4 * k)} dark="#c2c2c2" light={1} /><Cut id={`${id}l`} depth={Math.max(0.6, 4 * k)} dark="#a9a9a6" light={0.3} /></svg>
      {mid === null ? null : Array.from({ length: side * 2 + 1 }, (_, i) => mid - side + i).map((n) => {
        const d = date(n), at = n === mid, on = list.includes(name(d));
        return (
          <div key={n} className="dyk-d" data-n={n}>
            <span className="dyk-w" style={{ filter: `url(#${id}w)` }} aria-hidden>{d.toLocaleDateString(locale, { weekday: "narrow" })}</span>
            <button type="button" className="dyk-k" data-at={at ? "" : undefined} data-in={on ? "" : undefined} tabIndex={at ? 0 : -1} aria-current={at ? "date" : undefined} aria-pressed={on} aria-label={d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })} onClick={() => press(n)}>
              <i className="dyk-h" /><i className="dyk-b dyk-b1" /><i className="dyk-b dyk-b2" />
              <span className="dyk-o" aria-hidden>
                <i className="dyk-q" /><i className="dyk-r1" /><i className="dyk-r2" /><i className="dyk-e1" /><i className="dyk-e2" />
                <span className="dyk-n"><span className="dyk-n1" style={{ filter: `url(#${id}n)` }}>{d.getDate()}</span><span className="dyk-n2" style={{ filter: `url(#${id}l)` }}>{d.getDate()}</span></span>
              </span>
            </button>
          </div>
        );
      })}
      <i ref={tip} className="dyk-a" />
    </div>
  );
}
