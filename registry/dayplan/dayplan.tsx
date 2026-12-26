"use client";

/**
 * DayPlan: a day you plan by hand. Pull over free time and an event is there, carry it, stretch it, and events at the same time make room.
 *
 * The idea comes from the day view in Google Calendar. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type PlanEvent = { id: string; title: string; /** Minutes since midnight. */ start: number; end: number; color?: string };

export type DayPlanProps = {
  events: PlanEvent[];
  onChange: (events: PlanEvent[]) => void;
  /** First and last hour to show. */
  from?: number;
  to?: number;
  /** Minutes since midnight, for the red line. */
  now?: number;
  /** Events snap to this many minutes. */
  snap?: number;
  /** Height of an hour in pixels. */
  hour?: number;
  /** Colours for new events, one after another. */
  colors?: string[];
  /** Title of a new event. */
  untitled?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.dpl{box-sizing:border-box;width:100%;color:var(--dpl-i);background:var(--dpl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.dpl *{box-sizing:border-box}
.dpl p,.dpl ul,.dpl ol{margin:0;padding:0;list-style:none}
:where(.dpl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.dpl :focus-visible{outline:3px solid var(--dpl-i);outline-offset:2px}
.dpl-in{position:relative;margin-left:56px;user-select:none;-webkit-user-select:none;touch-action:pan-y;cursor:cell}
.dpl-l{position:absolute;left:0;right:0;height:0;border-top:1.5px solid color-mix(in srgb,var(--dpl-i) 13%,var(--dpl-p));pointer-events:none}.dpl-l span{position:absolute;right:100%;margin-right:12px;top:-11px;font-size:15px;opacity:.72;font-variant-numeric:tabular-nums}
.dpl-e{position:absolute;padding:0 3px 2px 0;transition:left .26s cubic-bezier(.3,1.1,.4,1),width .26s cubic-bezier(.3,1.1,.4,1),top .16s cubic-bezier(.3,1,.4,1),height .16s;touch-action:none}
.dpl-c{position:relative;height:100%;border-radius:11px;background:var(--c);color:#fff;padding:7px 11px;overflow:hidden;cursor:grab;transition:box-shadow .2s,transform .2s;outline-offset:2px;container-type:size}.dpl-e[data-on]{z-index:5}.dpl-e[data-on] .dpl-c{cursor:grabbing;transform:scale(1.02);box-shadow:0 14px 26px -8px rgb(0 0 0/.42)}
.dpl-c b{display:block;font-weight:650;font-size:16px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dpl-c span{display:block;font-size:15px;line-height:1.25;white-space:nowrap;font-variant-numeric:tabular-nums}@container(max-height:43px){.dpl-c span{display:none}}
.dpl-c input{width:100%;height:21px;padding:0;border:0;background:none;color:inherit;font:inherit;font-weight:650;line-height:1.2;letter-spacing:inherit;outline:0!important;user-select:text;-webkit-user-select:text}.dpl-c input::placeholder{color:inherit;opacity:.8}
.dpl-r{position:absolute;left:0;right:0;bottom:0;height:13px;cursor:ns-resize}.dpl-r::after{content:"";position:absolute;left:50%;bottom:4px;width:24px;height:3.5px;margin-left:-12px;border-radius:2px;background:currentColor;opacity:0;transition:opacity .15s}.dpl-e:hover .dpl-r::after,.dpl-e:focus-within .dpl-r::after{opacity:.75}
.dpl-now{position:absolute;left:-5px;right:0;height:0;border-top:2.500px solid #e5273a;z-index:4;pointer-events:none}.dpl-now::before{content:"";position:absolute;left:-1px;top:-7px;width:11px;height:11px;border-radius:50%;background:#e5273a}
.dpl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.dpl,.dpl *{transition:none!important;animation:none!important}}
`;

const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
/** Events that touch share the width: each one gets a column. */
const columns = (list: PlanEvent[]) => {
  const out = new Map<string, [number, number]>();
  let group: { id: string; col: number }[] = [], ends: number[] = [], until = -1;
  const close = () => { for (const g of group) out.set(g.id, [g.col, ends.length]); group = []; ends = []; };
  for (const e of [...list].sort((a, b) => a.start - b.start || b.end - a.end || (a.id < b.id ? -1 : 1))) {
    if (e.start >= until) close();
    let c = ends.findIndex((x) => x <= e.start);
    if (c < 0) c = ends.length;
    ends[c] = e.end;
    until = Math.max(until, e.end);
    group.push({ id: e.id, col: c });
  }
  close();
  return out;
};

type Hold = { id: string; kind: "move" | "end" | "new"; y: number; start: number; end: number; far: boolean };

export function DayPlan({ events, onChange, from = 8, to = 19, now, snap = 15, hour = 58, colors = ["#1f3bff", "#0b7a50", "#c2570c", "#7a2bd0", "#c81e5b"], untitled = "New event", ink = "#111113", paper = "#ffffff", className, style }: DayPlanProps) {
  const area = useRef<HTMLDivElement>(null);
  const hold = useRef<Hold | null>(null);
  const count = useRef(0), tap = useRef<number | null>(null);
  const [draft, setDraft] = useState<PlanEvent | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [edit, setEdit] = useState<string | null>(null);
  const live = useRef<PlanEvent | null>(null);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { if (edit) { field.current?.focus({ preventScroll: true }); field.current?.select(); } }, [edit]);
  const lo = from * 60, hi = to * 60, px = (m: number) => ((m - lo) / 60) * hour;
  const show = (e: PlanEvent | null) => { live.current = e; setDraft(e); };
  // While you hold an event, the list already contains it where it is now.
  const list = draft ? [...events.filter((e) => e.id !== draft.id), draft] : events;
  const cols = columns(list);
  const time = (y: number) => lo + ((y - area.current!.getBoundingClientRect().top) / hour) * 60;
  const round = (m: number) => Math.round(m / snap) * snap;
  const save = (e: PlanEvent) => onChange(events.some((x) => x.id === e.id) ? events.map((x) => (x.id === e.id ? e : x)) : [...events, e]);
  const fresh = (start: number, end: number): PlanEvent => { let id = ""; do id = `new-${++count.current}`; while (events.some((e) => e.id === id)); return { id, title: "", start, end, color: colors[events.length % colors.length] }; };
  const down = (e: PointerEvent, ev?: PlanEvent, kind: Hold["kind"] = "move") => {
    if (e.button || (e.target as HTMLElement).tagName === "INPUT") return;
    e.stopPropagation();
    if (ev) { hold.current = { id: ev.id, kind, y: e.clientY, start: ev.start, end: ev.end, far: false }; area.current!.setPointerCapture(e.pointerId); return; }
    tap.current = null;
    if (edit) return;
    const s = Math.max(lo, Math.min(hi - 30, Math.floor(time(e.clientY) / snap) * snap));
    hold.current = { id: "", kind: "new", y: e.clientY, start: s, end: s, far: false };
    // A finger on free time scrolls the page. A tap still makes an event.
    if (e.pointerType !== "mouse") tap.current = s;
    if (e.pointerType === "mouse") area.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const h = hold.current;
    if (!h) return;
    if (!h.far && Math.abs(e.clientY - h.y) < 5) return;
    if (h.kind === "new" && e.pointerType !== "mouse") { hold.current = null; return; }
    h.far = true;
    const by = round(((e.clientY - h.y) / hour) * 60);
    if (h.kind === "new") {
      const t = Math.max(lo, Math.min(hi, round(time(e.clientY)))), a = Math.min(t, h.start), b = Math.max(t, h.start + snap);
      show({ ...(live.current ?? fresh(a, b)), start: a, end: b });
      setHeld(live.current!.id);
      return;
    }
    const ev = events.find((x) => x.id === h.id);
    if (!ev) return;
    const d = Math.max(lo - h.start, Math.min(hi - h.end, by));
    show(h.kind === "move" ? { ...ev, start: h.start + d, end: h.end + d } : { ...ev, end: Math.max(h.start + snap, Math.min(hi, h.end + by)) });
    setHeld(ev.id);
  };
  const up = () => {
    const h = hold.current, d = live.current;
    hold.current = null;
    setHeld(null);
    if (!h) return;
    if (h.kind === "new") { if (tap.current === null) born(d ?? fresh(h.start, Math.min(hi, h.start + 60))); return; }
    if (d) save(d);
    show(null);
  };
  const born = (e: PlanEvent) => { show(null); save(e); setEdit(e.id); };
  const cancel = () => { hold.current = null; setHeld(null); show(null); };
  const keys = (e: KeyboardEvent, ev: PlanEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); return onChange(events.filter((x) => x.id !== ev.id)); }
    if (e.key === "Enter") { e.preventDefault(); return setEdit(ev.id); }
    const d = { ArrowDown: snap, ArrowUp: -snap }[e.key];
    if (!d) return;
    e.preventDefault();
    if (e.shiftKey) { if (ev.end + d <= hi && ev.end + d > ev.start) save({ ...ev, end: ev.end + d }); } else if (ev.start + d >= lo && ev.end + d <= hi) save({ ...ev, start: ev.start + d, end: ev.end + d });
  };
  const named = (ev: PlanEvent, v: string) => { setEdit(null); save({ ...ev, title: v.trim() || untitled }); };
  return (
    <div className={`dpl${className ? ` ${className}` : ""}`} style={{ "--dpl-i": ink, "--dpl-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-dayplan" precedence="default">{CSS}</style>
      <div ref={area} className="dpl-in" role="group" aria-label="Day" style={{ height: px(hi) }} onPointerDown={(e) => down(e)} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
        onClick={() => { const s = tap.current; tap.current = null; if (s !== null) born(fresh(s, Math.min(hi, s + 60))); }}>
        {Array.from({ length: to - from + 1 }, (_, i) => <div key={i} className="dpl-l" style={{ top: i * hour }}><span>{from + i}:00</span></div>)}
        {[...list].sort((a, b) => (a.id < b.id ? -1 : 1)).map((ev) => {
          const [c, n] = cols.get(ev.id) ?? [0, 1];
          return (
            <div key={ev.id} className="dpl-e" data-on={held === ev.id ? "" : undefined} style={{ top: px(ev.start), height: px(ev.end) - px(ev.start), left: `${(c / n) * 100}%`, width: `${100 / n}%`, "--c": ev.color ?? colors[0] } as CSSProperties} onPointerDown={(e) => down(e, ev)}>
              <div className="dpl-c" role="button" tabIndex={0} aria-label={`${ev.title || untitled}, ${clock(ev.start)} to ${clock(ev.end)}`} aria-describedby="dpl-help" onDoubleClick={() => setEdit(ev.id)} onKeyDown={(e) => keys(e, ev)}>
                {edit === ev.id ? <input ref={field} aria-label="Title" defaultValue={ev.title} placeholder={untitled} onBlur={(e) => named(ev, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { e.currentTarget.value = ev.title; e.currentTarget.blur(); } }} /> : <b>{ev.title || untitled}</b>}
                <span>{clock(ev.start)} to {clock(ev.end)}</span>
                <div className="dpl-r" onPointerDown={(e) => down(e, ev, "end")} />
              </div>
            </div>
          );
        })}
        {now !== undefined && now >= lo && now <= hi ? <div className="dpl-now" style={{ top: px(now) }} /> : null}
      </div>
      <span id="dpl-help" className="dpl-sr">Arrow keys move it, with Shift they make it longer or shorter. Enter renames, Delete removes.</span>
    </div>
  );
}
