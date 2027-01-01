"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer } from "react";

/*
  Daystack: a week you can move with your hands. Pick an event up and it says where it would land. Drop it on another
  one and they lie on a pile; press the pile and it opens, or take the top one off again. React only.
*/

export type DaystackEvent = {
  id: string;
  title: string;
  /** Days after `start`. */
  day: number;
  /** Hour it begins, and how many hours it takes. */
  hour: number;
  hours: number;
  color: string;
  /** After the time: "daily", "every two weeks". */
  note?: string;
};

export type DaystackProps = {
  /** First day of the week you begin with, "2026-08-23". */
  start: string;
  today?: string;
  defaultEvents: DaystackEvent[];
  onChange?: (events: DaystackEvent[]) => void;
  /** First and last hour that is seen. */
  from?: number;
  to?: number;
  /** Height of one hour, in px. */
  row?: number;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 41 }, (_, i) => (i === 40 ? 1 : +(1 - Math.exp(-i * 0.17) * (Math.cos(i * 0.19) + 0.89 * Math.sin(i * 0.19))).toFixed(4))).join()})`;
const CSS = `
.dst{position:relative;width:100%;background:#fbfbfb;color:#1d1d1f;letter-spacing:-.012em;-webkit-user-select:none;user-select:none}
.dst-h{display:flex;align-items:center;gap:9px;padding:14px 16px 10px;font-size:13px;font-weight:540}
.dst-h button{height:30px;padding:0 13px;border:0;border-radius:15px;background:#f3f3f4;color:inherit;font:inherit;cursor:pointer;box-shadow:0 1px 3px #0000000f,inset 0 0 0 .5px #0000000f;outline-color:#2f6bff;transition:background-color .2s}
.dst-h button:hover{background:#e9e9eb}
.dst-h span{display:flex}
.dst-h span button{padding:0 9px;border-radius:15px 0 0 15px}.dst-h span button+button{border-radius:0 15px 15px 0}
.dst-h svg{display:block;width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round}
.dst-g{position:relative;margin-left:46px}
.dst-d{position:absolute;top:0;bottom:0;text-align:center;font-size:12px;line-height:18px;font-weight:560}
.dst-d[data-odd]{background:#f5f5f6}
.dst-d b{display:block;width:22px;height:22px;margin:3px auto 0;border-radius:50%;line-height:22px;font-weight:560;font-variant-numeric:tabular-nums}
.dst-d[data-now] b{background:#1d1d1f;color:#fff}
.dst-l{position:absolute;left:0;right:0;height:1px;background:#0000000d}
.dst-l span{position:absolute;right:calc(100% + 8px);top:-8px;font-size:10.500px;line-height:16px;font-weight:500;color:#8b8b90;white-space:nowrap}
.dst-e{position:absolute;left:0;top:0;width:var(--w);height:var(--h);padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:grab;touch-action:none;outline:none;transform:translate(var(--x),var(--y));transition:transform .62s ${SPRING},height .62s ${SPRING},width .62s ${SPRING};-webkit-tap-highlight-color:transparent}
.dst-e[data-up]{cursor:grabbing;transition:none}
.dst-c{position:absolute;inset:0;border-radius:10px;background:var(--c);box-shadow:inset 0 0 0 1px #ffffff40,0 1px 2px #0000000f;overflow:hidden;transform-origin:var(--ox,50%) var(--oy,50%);transition:scale .45s ${SPRING},rotate .5s ${SPRING},box-shadow .3s}
.dst-e[data-up] .dst-c{scale:1.07;rotate:calc(var(--r,0)*1deg);transition:scale .35s ${SPRING},box-shadow .3s;box-shadow:inset 0 0 0 1px #ffffff40,0 18px 30px -10px #00000047}
.dst-e:focus-visible .dst-c{outline:2.500px solid #2f6bff;outline-offset:2px}
.dst-t{position:absolute;inset:0;padding:7px 9px;transition:filter .28s,opacity .28s}
.dst-t small,.dst-t strong{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:10.500px;line-height:14px;font-weight:500}
.dst-t small{opacity:.46;font-size:9.800px}
.dst-t strong{font-weight:600;font-size:11.500px}
.dst-t svg{position:absolute;left:9px;bottom:8px;width:42px;height:10px;fill:currentColor;opacity:.56}
.dst-e[data-up] .dst-t{filter:blur(4px);opacity:.42}
.dst-w{position:absolute;inset:0;display:grid;place-items:center;font-size:13px;font-weight:620;white-space:nowrap;opacity:0;filter:blur(6px);transition:opacity .25s,filter .25s;font-variant-numeric:tabular-nums}
.dst-e[data-up] .dst-w{opacity:1;filter:none}
.dst-e[data-under] .dst-t{opacity:0}
.dst-n{position:absolute;right:7px;bottom:7px;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:#00000029;font-size:10px;line-height:17px;font-weight:640;text-align:center;animation:dst .4s .35s ${SPRING} backwards}
.dst-s{position:absolute;left:0;top:0;border-radius:10px;border:1.500px dashed #0000002e;box-sizing:border-box;pointer-events:none;transition:transform .3s ${SPRING}}
.dst-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@keyframes dst{from{scale:0;opacity:0}}
@media (prefers-reduced-motion:reduce){.dst *{transition:none!important;animation:none!important}}
`;
const HEAD = 56, DAY = 864e5;
const clock = (h: number) => `${h % 12 || 12}:00 ${h % 24 < 12 ? "AM" : "PM"}`;
const fmt = (t: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en", { timeZone: "UTC", ...o }).format(t);

export function Daystack({ start, today, defaultEvents, onChange, from = 8, to = 15, row = 64, className, style }: DaystackProps) {
  const [list, setList] = useState(defaultEvents), [first, setFirst] = useState(0), [W, setW] = useState(0), [say, setSay] = useState("");
  const [held, setHeld] = useState<{ id: string; day: number; hour: number; w: number; h: number } | null>(null), [open, setOpen] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null), base = Date.parse(`${start}T00:00Z`), now = today ? Math.round((Date.parse(`${today}T00:00Z`) - base) / DAY) : -1e6;
  const n = W && W < 560 ? 3 : 7, col = W / n, seen = (d: number) => d >= first && d < first + n;
  useEffect(() => {
    const el = grid.current!, o = new ResizeObserver(() => setW(el.clientWidth));
    o.observe(el);
    // Where only three days fit, it begins with the day before today.
    if (el.clientWidth < 560 && now > 0) setFirst(now - 1);
    return () => o.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Events that begin together lie on one pile. The last in the list is on top. */
  const pile = (e: { day: number; hour: number }, all = list) => all.filter((o) => o.day === e.day && o.hour === e.hour && o.id !== held?.id);
  /** How long it looks: an hour on a pile, and never into the next one. */
  const long = (e: DaystackEvent, all = list) => {
    const next = Math.min(to, ...all.filter((o) => o.day === e.day && o.hour > e.hour && o.id !== held?.id).map((o) => o.hour));
    return pile(e, all).length > 1 ? 1 : Math.max(1, Math.min(e.hours, next - e.hour));
  };
  /** Where it would land: on the hour, or on the pile that is there. */
  const land = (id: string, day: number, hour: number) => {
    const d = Math.max(first, Math.min(first + n - 1, day)), h = Math.max(from, Math.min(to - 1, hour));
    const hit = list.find((o) => o.id !== id && o.day === d && h >= o.hour && h < o.hour + long(o));
    return { day: d, hour: hit ? hit.hour : h };
  };
  const drop = (id: string, at: { day: number; hour: number }) => {
    const e = { ...list.find((o) => o.id === id)!, ...at }, next = [...list.filter((o) => o.id !== id), e];
    setList(next); onChange?.(next);
    const k = next.filter((o) => o.day === at.day && o.hour === at.hour).length;
    setSay(`${e.title}, ${fmt(base + at.day * DAY, { weekday: "long" })} ${clock(at.hour)}${k > 1 ? `, on a pile of ${k}` : ""}`);
  };

  const down = (e: RPointer<HTMLButtonElement>, ev: DaystackEvent) => {
    if (e.button || !grid.current) return;
    const el = e.currentTarget, id = e.pointerId, r = el.getBoundingClientRect(), g = grid.current.getBoundingClientRect(), gx = e.clientX - r.left, gy = e.clientY - r.top, x0 = e.clientX, y0 = e.clientY;
    let moved = false, at = { day: ev.day, hour: ev.hour }, lean = 0, lv = 0, px = e.clientX, tx = px, raf = 0;
    el.setPointerCapture(id);
    const swing = () => {
      // It hangs from the hand, so it lags behind and swings back.
      const v = tx - px; px = tx;
      lv += (Math.max(-26, Math.min(26, v * 1.5)) - lean) * 0.11 - lv * 0.24; lean += lv;
      el.style.setProperty("--r", lean.toFixed(2));
      raf = requestAnimationFrame(swing);
    };
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id || (!moved && Math.hypot(m.clientX - x0, m.clientY - y0) < 4)) return;
      if (!moved) {
        moved = true; setOpen(null);
        el.style.setProperty("--ox", `${gx}px`); el.style.setProperty("--oy", `${gy}px`);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) raf = requestAnimationFrame(swing);
      }
      tx = m.clientX;
      const x = Math.max(-20, Math.min(g.width - r.width + 20, m.clientX - g.left - gx)), y = Math.max(HEAD - 12, Math.min(g.height - 40, m.clientY - g.top - gy));
      el.style.setProperty("--x", `${x}px`); el.style.setProperty("--y", `${y}px`);
      at = land(ev.id, first + Math.floor((x + r.width / 2) / col), from + Math.round((y - HEAD) / row));
      setHeld((h) => (h && h.day === at.day && h.hour === at.hour ? h : { id: ev.id, ...at, w: r.width, h: r.height }));
    };
    const up = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      cancelAnimationFrame(raf);
      if (!moved) return;
      el.dataset.moved = "1"; setTimeout(() => delete el.dataset.moved);
      setHeld(null);
      drop(ev.id, m.type === "pointerup" ? at : { day: ev.day, hour: ev.hour });
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };
  const key = (e: KeyboardEvent, ev: DaystackEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === "Escape") setOpen(null);
    if (!d) return;
    e.preventDefault(); setOpen(null);
    let h = ev.hour + d[1]!;
    const own = land(ev.id, ev.day + d[0]!, h);
    // Down and past a pile, not for ever on it.
    if (d[1] && own.hour === ev.hour) h += d[1]!;
    drop(ev.id, land(ev.id, ev.day + d[0]!, h));
  };

  return (
    <div className={className ? `dst ${className}` : "dst"} style={style} onPointerDown={(e) => { if (open && !(e.target as Element).closest(".dst-e")) setOpen(null); }}>
      <style href="daystack" precedence="default">{CSS}</style>
      <div className="dst-h">
        <button type="button" onClick={() => setFirst(n === 3 && now > 0 ? Math.max(0, now - 1) : Math.floor(Math.max(0, now) / 7) * 7)}>Today</button>
        <span><button type="button" aria-label="Earlier" onClick={() => setFirst(first - n)}><svg viewBox="0 0 12 12"><path d="M7.500 2 3.500 6l4 4" /></svg></button><button type="button" aria-label="Later" onClick={() => setFirst(first + n)}><svg viewBox="0 0 12 12"><path d="M4.500 2l4 4-4 4" /></svg></button></span>
        {fmt(base + first * DAY, { month: "short", year: "numeric" })}
      </div>
      <div ref={grid} className="dst-g" style={{ height: HEAD + (to - from) * row + 8 }}>
        {Array.from({ length: n }, (_, i) => { const d = first + i; return <div key={i} className="dst-d" data-odd={d % 2 ? "" : undefined} data-now={d === now ? "" : undefined} style={{ left: `${(i / n) * 100}%`, width: `${100 / n}%` }}>{fmt(base + d * DAY, { weekday: "short" })}<b>{fmt(base + d * DAY, { day: "numeric" })}</b></div>; })}
        {Array.from({ length: to - from }, (_, i) => <div key={i} className="dst-l" style={{ top: HEAD + i * row }}><span>{from + i === 12 ? "Midday" : `${(from + i) % 12 || 12} ${from + i < 12 ? "AM" : "PM"}`}</span></div>)}
        {held ? <div className="dst-s" style={{ width: col - 6, height: row - 5, transform: `translate(${(held.day - first) * col + 3}px,${HEAD + (held.hour - from) * row + 2}px)` }} /> : null}
        {W ? [...list].sort((a, b) => (a.id < b.id ? -1 : 1)).map((ev) => {
          const up = held?.id === ev.id;
          if (!seen(ev.day) && !up) return null;
          const on = pile(ev), k = on.length, deep = up ? 0 : k - 1 - on.findIndex((o) => o.id === ev.id), wide = open !== null && on.some((o) => o.id === open), under = Math.min(3, deep);
          const at = held && up ? held : ev, w = up ? held!.w : col - 6 - (wide ? 0 : under * 8), h = up ? held!.h : long(ev) * row - 5 - (k > 1 ? 5 : 0);
          const x = (at.day - first) * col + 3 + (wide ? 0 : under * 4), y = HEAD + (at.hour - from) * row + 2 + (wide ? deep * (h + 4) : under * 4);
          return (
            <button key={ev.id} type="button" className="dst-e" data-up={up ? "" : undefined} data-under={deep && !wide ? "" : undefined} tabIndex={deep && !wide ? -1 : 0} aria-hidden={deep && !wide ? true : undefined}
              aria-label={`${ev.title}, ${fmt(base + ev.day * DAY, { weekday: "long" })} ${clock(ev.hour)}${k > 1 ? `, pile of ${k}` : ""}. Arrow keys move it`}
              style={{ "--w": `${w}px`, "--h": `${h}px`, ...(up ? {} : { "--x": `${x}px`, "--y": `${y}px` }), "--c": ev.color, zIndex: up ? 90 : wide ? 60 - deep : 20 - Math.min(19, deep) } as CSSProperties}
              onPointerDown={(e) => down(e, ev)} onKeyDown={(e) => key(e, ev)} onClick={(e) => { if (!e.currentTarget.dataset.moved && k > 1) setOpen(wide ? null : ev.id); }}>
              <span className="dst-c">
                <span className="dst-t"><small>{[clock(ev.hour), ev.note].filter(Boolean).join(", ")}</small><strong>{ev.title}</strong>{h > 52 ? <svg viewBox="0 0 42 10" aria-hidden><path d="M9.700.3.200 4.200l4.200 1.400L5.800 9.800zM20 .8a4.200 4.200 0 1 1-2 7.900l-2.300.8.800-2.200A4.200 4.200 0 0 1 20 .8zM36.500.5a3 3 0 0 1 3 3v2.300l1.200 1.700h-8.400l1.200-1.700V3.500a3 3 0 0 1 3-3zM35.200 8.300h2.600a1.300 1.300 0 0 1-2.600 0z" /></svg> : null}</span>
                <span className="dst-w" aria-hidden>{held && up ? `${fmt(base + held.day * DAY, { weekday: "short" })} ${clock(held.hour)}` : ""}</span>
                {k > 3 && !deep && !up && !wide ? <span className="dst-n" aria-hidden>{k}</span> : null}
              </span>
            </button>
          );
        }) : null}
      </div>
      <span className="dst-v" role="status">{say}</span>
    </div>
  );
}
