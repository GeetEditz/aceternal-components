"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";

/*
  SaveDate: a moulded button that puts a day in the calendar. Its words are engraved, and the calendar on it has a page
  of frosted glass. Press it and it gives, the day rises into the glass, and the words say that it is in. Press again to
  take it out. React only.
*/

export type CalendarEvent = { title: string; start: Date; /** An hour after the start if left out. */ end?: Date; place?: string; notes?: string };

export type SaveDateProps = {
  /** The day that shows in the calendar once it is in. */
  day?: number | string;
  /** The small line, before and after. */
  before?: string;
  after?: string;
  /** The large line. */
  children?: string;
  /** In the calendar or not. Leave it out and the button remembers for itself. */
  saved?: boolean;
  defaultSaved?: boolean;
  onSavedChange?: (saved: boolean) => void;
  /** Give it the event and a press hands over an .ics file, which every calendar can open. */
  event?: CalendarEvent;
  /** Height, in px. Everything else follows. */
  size?: number;
  /** Colours of the strip at the top of the calendar. */
  from?: string;
  to?: string;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
/** All lengths are in --u, of which the button is 684 high. */
const u = (n: number) => `calc(var(--u)*${n})`;
const CSS = `
.svd{position:relative;display:inline-block;height:${u(684)};padding:0;border:0;border-radius:${u(342)};background:none;color:#9a9087;font-family:inherit;text-align:left;white-space:nowrap;cursor:pointer;outline:none;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.svd i{display:block;position:absolute;border-radius:${u(342)};font-style:normal}
.svd-s{inset:0;box-shadow:0 ${u(6)} ${u(9)} #00000017,0 ${u(34)} ${u(46)} ${u(-8)} #00000014,0 ${u(92)} ${u(96)} ${u(-14)} #0000000d;transition:opacity .3s}
.svd .svd-r{inset:${u(-23)};border-radius:${u(365)};background:linear-gradient(#fff 12%,#fafafa 30%,#fafafa00 62%)}
.svd-b{inset:0;background:#f6f6f6;box-shadow:inset 0 0 0 max(.75px,${u(3)}) #cfcfcf}
.svd-f{position:relative;display:flex;align-items:center;gap:${u(104)};height:100%;margin:0;padding:0 ${u(250)} 0 ${u(235)};box-sizing:border-box;transition:transform .35s ${SPRING}}
.svd-f::before{content:"";position:absolute;inset:${u(24)};border-radius:${u(318)};background:linear-gradient(#fefefe,#fafafa 19%,#f5f4f2 50%,#ebeae9);transition:filter .2s}
.svd:hover .svd-f::before{filter:brightness(1.012)}
.svd:active .svd-f{transform:scale(.982)}
.svd:active .svd-f::before{filter:brightness(.975)}
.svd:active .svd-s{opacity:.45}
.svd:focus-visible .svd-b{box-shadow:0 0 0 2px #6aaeff}
.svd-c{position:relative;flex:none;width:${u(256)};height:${u(284)}}
.svd .svd-t{left:${u(3)};top:${u(26)};width:${u(250)};height:${u(93)};border-radius:${u(33)} ${u(33)} ${u(44)} ${u(44)};background:linear-gradient(97deg,var(--from) 14%,color-mix(in srgb,var(--from) 22%,#c0c6cf) 44%,var(--to) 72%)}
.svd .svd-g{inset:${u(72)} 0 0;border-radius:${u(42)};background:#f1f4f5bd;box-shadow:inset 0 0 0 max(.5px,${u(1.5)}) #effaffe6,inset 0 0 ${u(62)} #a9d3f566;overflow:hidden;transition:transform .5s ${SPRING};transform-origin:50% 0}
.svd .svd-p{top:0;width:${u(24)};height:${u(52)};border-radius:${u(12)};background:#dcdde9;box-shadow:inset 0 0 0 max(.5px,${u(3)}) #e6e6ef,0 ${u(2)} ${u(4)} #0000000d;transition:transform .5s ${SPRING}}
.svd-n{position:absolute;inset:0;display:grid;place-items:center;font-size:${u(150)};font-weight:560;letter-spacing:-.05em;line-height:1;color:color-mix(in srgb,var(--to) 74%,#1b3a63);transform:translateY(70%);opacity:0;transition:transform .5s ${SPRING},opacity .2s}
.svd[data-in] .svd-n{transform:translateY(${u(8)});opacity:1;transition-delay:.06s}
.svd[data-in] .svd-p{animation:svd-p .5s ${SPRING}}
.svd-w{position:relative;display:grid;gap:${u(24)};line-height:1.2}
.svd-l{display:grid;justify-items:start;font-size:${u(89)};letter-spacing:-.012em;color:#b1a8a2}
.svd-l span{grid-area:1/1;transition:transform .45s ${SPRING},opacity .2s,filter .2s}
.svd-l span[data-off]{opacity:0;transform:translateY(-55%)}
.svd-l span[data-off]+span[data-off],.svd-l span+span[data-off]{transform:translateY(55%)}
.svd-m{font-size:${u(130)};font-weight:450;letter-spacing:-.022em}
.svd-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@keyframes svd-p{40%{transform:translateY(${u(-12)})}}
@media (prefers-reduced-motion:reduce){.svd *{transition-duration:.01s!important;animation:none!important}}
`;

/** Cuts letters into the surface: shade under their upper edge, and light on the edge below. */
const Cut = ({ id, depth, dark }: { id: string; depth: number; dark: string }) => (
  <filter id={id} x="-8%" y="-15%" width="116%" height="140%" colorInterpolationFilters="sRGB">
    <feOffset in="SourceAlpha" dy={depth * 0.8} result="low" /><feFlood floodColor="#fff" floodOpacity=".95" /><feComposite in2="low" operator="in" result="light" />
    <feComponentTransfer in="SourceAlpha"><feFuncA type="table" tableValues="1 0" /></feComponentTransfer><feGaussianBlur stdDeviation={depth * 0.55} /><feOffset dy={depth} result="edge" />
    <feFlood floodColor={dark} /><feComposite in2="edge" operator="in" /><feComposite in2="SourceAlpha" operator="in" result="shade" />
    <feMerge><feMergeNode in="light" /><feMergeNode in="SourceGraphic" /><feMergeNode in="shade" /></feMerge>
  </filter>
);

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, "");
const words = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** The event as a file that calendars open. */
function hand({ title, start, end = new Date(+start + 36e5), place, notes }: CalendarEvent) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SaveDate//EN", "BEGIN:VEVENT", `UID:${stamp(start)}-${Math.random().toString(36).slice(2)}`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${words(title)}`, place && `LOCATION:${words(place)}`, notes && `DESCRIPTION:${words(notes)}`, "END:VEVENT", "END:VCALENDAR", ""];
  const url = URL.createObjectURL(new Blob([lines.filter((l) => l !== undefined).join("\r\n")], { type: "text/calendar" }));
  Object.assign(document.createElement("a"), { href: url, download: `${title.replace(/[^\p{L}\p{N}]+/gu, "-") || "event"}.ics` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function SaveDate({ day, before = "Add to", after = "Added to", children = "My Calendar", saved, defaultSaved = false, onSavedChange, event, size = 104, from = "#f8d27c", to = "#79b4ff", className, style }: SaveDateProps) {
  const id = useId().replace(/\W/g, "");
  const [own, setOwn] = useState(defaultSaved);
  const [today, setToday] = useState<number>();
  const on = saved ?? own, k = size / 684;
  useEffect(() => setToday(new Date().getDate()), []);

  const press = () => {
    if (!on && event) hand(event);
    setOwn(!on);
    onSavedChange?.(!on);
  };
  const cut = (n: string) => ({ filter: `url(#${id}${n})` });
  return (
    <button type="button" aria-pressed={on} aria-label={`${on ? after : before} ${children}`} data-in={on ? "" : undefined} onClick={press} className={className ? `svd ${className}` : "svd"} style={{ "--u": `${k}px`, "--from": from, "--to": to, ...style } as CSSProperties}>
      <style href="savedate" precedence="default">{CSS}</style>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden><Cut id={`${id}a`} depth={Math.max(0.5, 4 * k)} dark="#857c77" /><Cut id={`${id}b`} depth={Math.max(0.6, 5 * k)} dark="#6a625c" /><Cut id={`${id}c`} depth={Math.max(0.5, 4 * k)} dark={`color-mix(in srgb,${to} 45%,#10233f)`} /></svg>
      <i className="svd-s" /><i className="svd-r" /><i className="svd-b" />
      <span className="svd-f">
        <span className="svd-c" aria-hidden>
          <i className="svd-t" />
          <i className="svd-g"><span className="svd-n"><span style={cut("c")}>{day ?? event?.start.getDate() ?? today}</span></span></i>
          <i className="svd-p" style={{ left: u(48) }} /><i className="svd-p" style={{ left: u(184) }} />
        </span>
        <span className="svd-w" aria-hidden>
          <span className="svd-l"><span data-off={on ? "" : undefined} style={cut("a")}>{before}</span><span data-off={on ? undefined : ""} style={cut("a")}>{after}</span></span>
          <span className="svd-m" style={cut("b")}>{children}</span>
        </span>
      </span>
    </button>
  );
}
