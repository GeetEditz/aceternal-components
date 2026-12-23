"use client";

/*
  MeetingTime: finds an hour that suits everybody. Every city has its own day under one line. Pull the line, and the
  bars rise around it; when everybody is at work it says so. Self-contained: React only.
*/

import { useRef, useState, type CSSProperties } from "react";

export type MeetingTimeProps = {
  /** Time zones by their official name, such as "Europe/Lisbon". */
  cities: { name: string; zone: string }[];
  /** The day in the first city, as "2027-03-10". */
  date: string;
  /** First and last hour of a working day. */
  hours?: [number, number];
  /** Time in the first city to begin with, such as 10.5 for half past ten. */
  defaultTime?: number;
  onChange?: (iso: string) => void;
  locale?: string;
  hour12?: boolean;
  /** Colour when it suits everybody. */
  good?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.mtg{width:100%;font-variant-numeric:tabular-nums}
.mtg-area{position:relative;cursor:ew-resize;touch-action:pan-y;user-select:none;border-radius:14px}
.mtg-area:focus-visible{outline:2px solid currentColor;outline-offset:8px}
.mtg-bars{position:relative;display:flex;align-items:flex-end;gap:2px;height:42px}
.mtg-bars>span:not(.mtg-line){flex:1;min-width:0;border-radius:3px;transform-origin:50% 100%;transition:height .26s cubic-bezier(.25,1.3,.35,1),background-color .25s}
.mtg-line{position:absolute;top:-3px;bottom:-7px;width:2px;margin-left:-1px;border-radius:2px;transition:left .22s cubic-bezier(.2,.9,.25,1),background-color .25s;pointer-events:none}
.mtg-bars[data-last=true] .mtg-line::after{content:"";position:absolute;left:-7px;bottom:-8px;width:16px;height:16px;border-radius:8px;background:inherit}
.mtg[data-held=true] .mtg-line{transition-duration:.06s,.25s}
@media(prefers-reduced-motion:reduce){.mtg *{transition:none!important}}
`;
const HALF = 1800000;

/* Hours that a zone is ahead of UTC at one moment, summer time included. */
function ahead(zone: string, at: number) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(at).map((x) => [x.type, +x.value]));
  return (Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!) - Math.floor(at / 60000) * 60000) / 3600000;
}

export function MeetingTime({ cities, date, hours = [9, 18], defaultTime = 10, onChange, locale = "en-GB", hour12 = false, good = "#0f8a52", ink = "#111113", paper = "#ffffff", className, style }: MeetingTimeProps) {
  const area = useRef<HTMLDivElement>(null);
  const [slot, setSlot] = useState(Math.round(defaultTime * 2));
  const [held, setHeld] = useState(false);
  const noon = Date.parse(`${date}T12:00:00Z`);
  const zero = Date.parse(`${date}T00:00:00Z`) - ahead(cities[0]!.zone, noon) * 3600000; // midnight in the first city
  const rows = cities.map((c) => ({ ...c, shift: Math.round((ahead(c.zone, noon) - ahead(cities[0]!.zone, noon)) * 2) }));
  const local = (shift: number, s: number) => (((s + shift) % 48) + 48) % 48;
  const works = (shift: number, s: number) => local(shift, s) >= hours[0] * 2 && local(shift, s) < hours[1] * 2;
  const count = (s: number) => rows.filter((r) => works(r.shift, s)).length;
  const all = count(slot) === rows.length;

  const set = (s: number) => {
    const next = Math.max(0, Math.min(47, s));
    if (next === slot) return;
    setSlot(next);
    onChange?.(new Date(zero + next * HALF).toISOString());
  };
  const point = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    set(Math.floor(((e.clientX - r.left) / r.width) * 48));
  };
  // The slot that suits most people; of several in a row, the middle one.
  const best = () => {
    const top = Math.max(...Array.from({ length: 48 }, (_, s) => count(s)));
    let run: number[] = [];
    let win: number[] = [];
    for (let s = 0; s <= 48; s++) {
      if (s < 48 && count(s) === top) run.push(s);
      else {
        if (run.length > win.length) win = run;
        run = [];
      }
    }
    set(win[Math.floor((win.length - 1) / 2)] ?? slot);
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const clock = (zone: string) => new Intl.DateTimeFormat(locale, { timeZone: zone, hour: "2-digit", minute: "2-digit", hour12 }).format(zero + slot * HALF);
  const day = (shift: number) => ({ "-1": "The day before", "0": "", "1": "The day after" })[Math.floor((slot + shift) / 48)] ?? "";
  const verdict = all ? "Good for everybody" : `At work: ${count(slot)} of ${rows.length}`;
  const x = `${((slot + 0.5) / 48) * 100}%`;

  return (
    <div className={`mtg ${className ?? ""}`} data-held={held} style={{ color: ink, ...style }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 22 }}>
        <strong role="status" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em", color: all ? good : ink, transition: "color .25s" }}>{verdict}</strong>
        <button type="button" onClick={best} style={{ height: 40, padding: "0 14px", border: `1px solid ${soft(16)}`, borderRadius: 12, background: paper, color: ink, font: "inherit", fontSize: 15, cursor: "pointer", whiteSpace: "nowrap" }}>Best time</button>
      </div>
      <div
        ref={area}
        className="mtg-area"
        role="slider"
        tabIndex={0}
        aria-label="Time of the meeting"
        aria-valuemin={0}
        aria-valuemax={47}
        aria-valuenow={slot}
        aria-valuetext={`${rows.map((r) => `${r.name} ${clock(r.zone)}`).join(", ")}. ${verdict}`}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 4, PageDown: -4 }[e.key];
          if (!by) return;
          e.preventDefault();
          set(slot + by);
        }}
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(true);
          point(e);
        }}
        onPointerMove={(e) => held && point(e)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
      >
        {rows.map((r, i) => {
          const on = works(r.shift, slot);
          return (
            <div key={r.name} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6, fontSize: 16 }}>
                <span>{r.name}<span style={{ marginLeft: 10, fontSize: 14, color: soft(64) }}>{day(r.shift)}</span></span>
                <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", color: on ? (all ? good : ink) : soft(58), transition: "color .25s" }}>{clock(r.zone)}</span>
              </div>
              <div className="mtg-bars" data-last={i === rows.length - 1} aria-hidden>
                <span className="mtg-line" style={{ left: x, background: all ? good : "#e5432d" }} />
                {Array.from({ length: 48 }, (_, s) => {
                  const w = works(r.shift, s);
                  const near = Math.exp(-((s - slot) ** 2) / 7);
                  return <span key={s} style={{ height: `${(w ? 50 : 18) + near * (w ? 50 : 34)}%`, background: w ? (all && near > 0.25 ? good : ink) : soft(17) }} />;
                })}
              </div>
            </div>
          );
        })}
      </div>
      <style href="aceternal-meetingtime" precedence="default">{CSS}</style>
    </div>
  );
}
