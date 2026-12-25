"use client";

/*
  Widgets: six small live tiles, for a dashboard or a home page. Each one fills the box it is in and shows more when
  the box gets wider or taller. Clock, Weather, Calendar, Batteries, Rings and Music. Self-contained: React only.
  The idea comes from the widgets on iPhone and Mac. These are independent versions, drawn from scratch.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Base = { className?: string; style?: CSSProperties; /** Background. */ paper?: string; ink?: string };

const CSS = `
.wdg{position:relative;width:100%;height:100%;container-type:size;overflow:hidden;border-radius:inherit;background:var(--wdg-p);color:var(--wdg-i);font-variant-numeric:tabular-nums;letter-spacing:-.02em;-webkit-font-smoothing:antialiased}
.wdg-in{--u:1cqh;position:absolute;inset:0;padding:calc(10*var(--u));display:flex;flex-direction:column;box-sizing:border-box;font-size:calc(8.200*var(--u));line-height:1.2}
.wdg p{margin:0}
.wdg [data-wide],.wdg [data-tall]{display:none}
@container (min-aspect-ratio:3/2){.wdg-in [data-wide]{display:var(--as,flex)}.wdg-in [data-small]{display:none!important}}
@container (min-width:230px) and (max-aspect-ratio:3/2){.wdg-in{--u:.52cqh}.wdg-in [data-wide],.wdg-in [data-tall]{display:var(--as,flex)}.wdg-in [data-small]{display:none!important}}
.wdg small{font-size:calc(7.200*var(--u));opacity:.76}
.wdg-big{font-size:calc(31*var(--u));line-height:1;font-weight:500;letter-spacing:-.055em}
.wdg svg{display:block}
.wdg-ring{transition:stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)}
.wdg-hand{transition:transform .5s cubic-bezier(.3,1.8,.5,1)}
.wdg-spin{animation:wdg-spin 40s linear infinite;transform-origin:center;transform-box:fill-box}
.wdg-drift{animation:wdg-drift 7s ease-in-out infinite alternate}
.wdg-drop{animation:wdg-drop .9s linear infinite}
.wdg-bar{transform-box:fill-box;transform-origin:50% 100%;animation:wdg-bar .9s ease-in-out infinite alternate;animation-play-state:var(--wdg-run)}
.wdg-b{all:unset;display:grid;place-items:center;cursor:pointer;width:max(44px,calc(22*var(--u)));height:max(44px,calc(22*var(--u)));margin:calc(-4*var(--u));border-radius:50%;transition:scale .3s cubic-bezier(.3,1.4,.5,1);-webkit-tap-highlight-color:transparent}
.wdg-b svg{width:calc(13*var(--u));height:calc(13*var(--u))}
.wdg-b:active{scale:.86}
.wdg-b:focus-visible{outline:3px solid currentColor;outline-offset:-3px}
@keyframes wdg-spin{to{transform:rotate(1turn)}}@keyframes wdg-drift{to{transform:translateX(7px)}}
@keyframes wdg-drop{from{transform:translate(2px,-9px);opacity:0}30%,70%{opacity:1}to{transform:translate(-2px,9px);opacity:0}}
@keyframes wdg-bar{from{transform:scaleY(.25)}}
@media(prefers-reduced-motion:reduce){.wdg *{animation:none!important;transition-duration:.01s!important}}
`;
function Frame({ paper = "#ffffff", ink = "#0c0c0e", className, style, label, children }: Base & { label: string; children: ReactNode }) {
  return (
    <section aria-label={label} className={`wdg ${className ?? ""}`} style={{ "--wdg-p": paper, "--wdg-i": ink, ...style } as CSSProperties}>
      <style href="aceternal-widgets" precedence="default">
        {CSS}
      </style>
      {children}
    </section>
  );
}
const u = (n: number) => `calc(${n}*var(--u))`;
/** The time, after the page has loaded, so that server and browser never disagree. */
function useNow(every: number) {
  const [now, set] = useState<Date | null>(null);
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      set(new Date());
      timer = window.setTimeout(tick, every - (Date.now() % every) + 8);
    };
    tick();
    return () => clearTimeout(timer);
  }, [every]);
  return now;
}
/** True once it has been seen, so that rings fill when you look. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, set] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e!.isIntersecting && set(true), { threshold: 0.4 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

/* ---------- Clock ---------- */
export type ClockProps = Base & { city?: string; /** Such as "Europe/Copenhagen". The visitor's own if you leave it out. */ timeZone?: string; accent?: string };
export function Clock({ city = "Local time", timeZone, accent = "#ff5a2e", paper = "#0c0c0e", ink = "#ffffff", ...rest }: ClockProps) {
  const now = useNow(1000);
  const parts = now ? new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "long" }).formatToParts(now) : [];
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const [h, m, s] = [Number(get("hour")), Number(get("minute")), Number(get("second"))];
  // Counted on from the day, so that a hand never turns back at twelve.
  const all = now ? Math.floor(now.getTime() / 60000) * 60 + s : 0;
  return (
    <Frame label={now ? `${city}, ${get("hour")}:${get("minute")}` : city} paper={paper} ink={ink} {...rest}>
      <div className="wdg-in" style={{ flexDirection: "row", padding: u(7), gap: u(12), alignItems: "center" }}>
        <svg viewBox="-50 -50 100 100" style={{ height: "100%", maxWidth: "100%", flex: "0 1 auto", aspectRatio: 1 }} aria-hidden="true">
          <circle r="50" fill={ink} />
          {Array.from({ length: 60 }, (_, i) => (
            <path key={i} d={i % 5 ? "M0-46.500v2.500" : "M0-46.500v5"} transform={`rotate(${i * 6})`} stroke={paper} strokeWidth={i % 5 ? 0.7 : 1.5} strokeLinecap="round" opacity={i % 5 ? 0.5 : 1} />
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const a = ((i + 1) * Math.PI) / 6;
            return (
              <text key={i} x={(Math.sin(a) * 34.5).toFixed(2)} y={(-Math.cos(a) * 34.5 + 3.4).toFixed(2)} textAnchor="middle" fontSize="9.500" fontWeight="600" fill={paper} letterSpacing="-.4">
                {i + 1}
              </text>
            );
          })}
          {now && (
            <>
              <g transform={`rotate(${((h % 12) + m / 60) * 30})`} stroke={paper} strokeLinecap="round"><path d="M0 0v-10" strokeWidth="1.800" /><path d="M0-9v-13" strokeWidth="4.600" /></g>
              <g transform={`rotate(${(m + s / 60) * 6})`} stroke={paper} strokeLinecap="round"><path d="M0 0v-10" strokeWidth="1.800" /><path d="M0-9v-29" strokeWidth="4.600" /></g>
              <g className="wdg-hand" style={{ transform: `rotate(${(all % 86400) * 6}deg)` }}><path d="M0 9v-50" stroke={accent} strokeWidth="1.300" strokeLinecap="round" /></g>
            </>
          )}
          <circle r="2.400" fill={accent} /><circle r="1" fill={paper} />
        </svg>
        <div data-wide="" style={{ flexDirection: "column", gap: u(2), minWidth: 0, flex: 1 }}>
          <p className="wdg-big" style={{ fontSize: u(25) }}>{now ? `${get("hour")}:${get("minute")}` : "–"}</p>
          <p style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{city}</p>
          <small>{get("weekday")}</small>
        </div>
      </div>
    </Frame>
  );
}

/* ---------- Weather ---------- */
export type Sky = "sun" | "cloud" | "rain" | "night";
export type WeatherProps = Base & { city: string; /** In words: "Sunny spells". */ text: string; sky: Sky; now: number; high: number; low: number; hours?: { label: string; sky: Sky; value: number }[]; days?: { label: string; sky: Sky; low: number; high: number }[] };
const SKY: Record<Sky, [string, string]> = { sun: ["#1e8fff", "#ffffff"], cloud: ["#5d7fa8", "#ffffff"], rain: ["#33506f", "#ffffff"], night: ["#141a4a", "#ffffff"] };
const CLOUD = "M9 25a6.500 6.500 0 0 1 .6-13A9 9 0 0 1 26.500 13a6 6 0 0 1-.5 12z";
function SkyIcon({ sky, live }: { sky: Sky; live?: boolean }) {
  const go = (c: string) => (live ? c : undefined);
  return (
    <svg viewBox="0 0 36 36" width="100%" height="100%" aria-hidden="true">
      {sky === "sun" && <><g className={go("wdg-spin")} stroke="#ffd23f" strokeWidth="2.600" strokeLinecap="round">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M18 3v3.500" transform={`rotate(${i * 45} 18 18)`} />)}</g><circle cx="18" cy="18" r="8" fill="#ffd23f" /></>}
      {sky === "cloud" && <><circle cx="24" cy="12" r="6.500" fill="#ffd23f" /><g className={go("wdg-drift")}><path d={CLOUD} fill="#fff" transform="translate(-1 3)" /></g></>}
      {sky === "rain" && <>{[11, 18, 25].map((x, i) => <path key={x} className={go("wdg-drop")} style={{ animationDelay: `${i * -0.33}s` }} d={`M${x} 26l-1.500 5`} stroke="#8fd3ff" strokeWidth="2.400" strokeLinecap="round" />)}<path d={CLOUD} fill="#fff" transform="translate(0 -4)" /></>}
      {sky === "night" && <><path d="M22 6a12 12 0 1 0 8 18A12 12 0 0 1 22 6z" fill="#ffe9a8" /><circle cx="29" cy="10" r="1.400" fill="#fff" /></>}
    </svg>
  );
}
export function Weather({ city, text, sky, now, high, low, hours = [], days = [], paper = SKY[sky][0], ink = SKY[sky][1], ...rest }: WeatherProps) {
  const [lo, hi] = [Math.min(...days.map((d) => d.low)), Math.max(...days.map((d) => d.high))];
  const icon = (s: Sky, n: number, live = false) => <span style={{ display: "block", width: u(n), height: u(n), flex: "none" }}><SkyIcon sky={s} live={live} /></span>;
  return (
    <Frame label={`Weather in ${city}: ${now} degrees, ${text}`} paper={paper} ink={ink} {...rest}>
      <div className="wdg-in">
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <p style={{ fontWeight: 600, fontSize: u(9) }}>{city}</p>
            <p className="wdg-big" style={{ marginTop: u(2) }}>{now}°</p>
          </div>
          <div data-wide="" style={{ flexDirection: "column", alignItems: "flex-end", textAlign: "right" }}>{icon(sky, 21, true)}<p style={{ fontWeight: 600, marginTop: u(2) }}>{text}</p><small>{high}° / {low}°</small></div>
        </div>
        <div data-small="" style={{ marginTop: "auto" }}>{icon(sky, 19, true)}<p style={{ fontWeight: 600, marginTop: u(2.5) }}>{text}</p><small>{high}° / {low}°</small></div>
        <div data-wide="" style={{ marginTop: "auto", justifyContent: "space-between" }}>
          {hours.slice(0, 6).map((h) => <div key={h.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: u(2) }}><small>{h.label}</small>{icon(h.sky, 13)}<p style={{ fontWeight: 600 }}>{h.value}°</p></div>)}
        </div>
        {days.length > 0 && (
          <div data-tall="" style={{ flexDirection: "column", gap: u(4.5), marginTop: u(10), paddingTop: u(9), borderTop: "1px solid color-mix(in srgb,currentColor 26%,transparent)" }}>
            {days.slice(0, 5).map((d) => (
              <div key={d.label} style={{ display: "grid", gridTemplateColumns: `${u(26)} ${u(13)} ${u(17)} 1fr ${u(17)}`, alignItems: "center", gap: u(4) }}>
                <p style={{ fontWeight: 600 }}>{d.label}</p>{icon(d.sky, 12)}<p style={{ opacity: 0.76, textAlign: "right" }}>{d.low}°</p>
                <i style={{ position: "relative", height: u(3.4), borderRadius: 9, background: "color-mix(in srgb,currentColor 24%,transparent)" }}><i style={{ position: "absolute", inset: 0, left: `${((d.low - lo) / (hi - lo || 1)) * 100}%`, right: `${100 - ((d.high - lo) / (hi - lo || 1)) * 100}%`, borderRadius: 9, background: "#ffd23f" }} /></i>
                <p style={{ fontWeight: 600, textAlign: "right" }}>{d.high}°</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Frame>
  );
}

/* ---------- Calendar ---------- */
export type CalendarProps = Base & { /** Today, if you leave it out. */ date?: Date; events?: { title: string; time: string; color?: string }[]; accent?: string };
export function Calendar({ date, events = [], accent = "#ff3b30", ...rest }: CalendarProps) {
  const live = useNow(60000);
  const d = date ?? live;
  const day = d?.getDate() ?? 0;
  const lead = d ? (new Date(d.getFullYear(), d.getMonth(), 1).getDay() + 6) % 7 : 0;
  const long = d ? new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() : 0;
  const say = (o: Intl.DateTimeFormatOptions) => (d ? new Intl.DateTimeFormat("en-GB", o).format(d) : "");
  const list = (n: number) =>
    events.slice(0, n).map((e) => (
      <div key={e.title + e.time} style={{ display: "flex", gap: u(4), minWidth: 0 }}>
        <i style={{ width: u(2.4), borderRadius: 9, background: e.color ?? accent, flex: "none" }} />
        <div style={{ minWidth: 0 }}><p style={{ fontWeight: 600, fontSize: u(7.6), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</p><small style={{ display: "block", fontSize: u(6.8) }}>{e.time}</small></div>
      </div>
    ));
  return (
    <Frame label={`Calendar, ${say({ weekday: "long", day: "numeric", month: "long" })}`} {...rest}>
      <div className="wdg-in" style={{ flexDirection: "row", gap: u(12) }}>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <p style={{ color: accent, fontWeight: 600 }}>{say({ weekday: "long" })}</p>
          <p className="wdg-big">{day || ""}</p>
          <div data-small="" style={{ marginTop: "auto", display: "grid", gap: u(4) }}>{events.length ? list(2) : <small>Nothing planned</small>}</div>
          <div data-wide="" style={{ marginTop: "auto", flexDirection: "column", gap: u(4.5) }}>{events.length ? list(2) : <small>Nothing planned</small>}</div>
          <div data-tall="" style={{ marginTop: u(4.5), flexDirection: "column", gap: u(4.5) }}>{events.slice(2, 5).length ? events.slice(2, 5).map((e) => <div key={e.title} style={{ display: "flex", gap: u(4) }}><i style={{ width: u(2.4), borderRadius: 9, background: e.color ?? accent, flex: "none" }} /><div><p style={{ fontWeight: 600, fontSize: u(7.6) }}>{e.title}</p><small style={{ display: "block", fontSize: u(6.8) }}>{e.time}</small></div></div>) : null}</div>
        </div>
        <div data-wide="" style={{ flex: "none", width: "50%", flexDirection: "column", fontSize: u(6.9), textAlign: "center" }}>
          <p style={{ color: accent, fontWeight: 600, textAlign: "left", paddingLeft: u(3), marginBottom: u(3), fontSize: u(7.6) }}>{say({ month: "long" })}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", rowGap: u(0.4), alignItems: "center" }}>
            {[..."MTWTFSS"].map((w, i) => <span key={i} style={{ opacity: 0.64, fontWeight: 600, height: u(10.4) }}>{w}</span>)}
            {Array.from({ length: long }, (_, i) => (
              <span key={i} style={{ gridColumnStart: i ? undefined : lead + 1, height: u(10.8), aspectRatio: 1, justifySelf: "center", display: "grid", placeItems: "center", borderRadius: "50%", fontWeight: 600, background: i + 1 === day ? accent : undefined, color: i + 1 === day ? "#fff" : undefined }}>{i + 1}</span>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ---------- Batteries ---------- */
export type Device = { name: string; kind: "phone" | "laptop" | "watch" | "headphones"; level: number; charging?: boolean };
const KIND: Record<Device["kind"], string> = {
  phone: "M13 8h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2zM16.500 25h3",
  laptop: "M10 11.500h16v10.500H10zM7 25.500h22",
  watch: "M14 13h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM14.500 13l.7-4h5.600l.7 4M14.500 23l.7 4h5.600l.7-4",
  headphones: "M9.500 21v-3a8.500 8.500 0 0 1 17 0v3M9.500 20h2.500v6.500h-1a1.500 1.500 0 0 1-1.500-1.500zM26.500 20H24v6.500h1a1.500 1.500 0 0 0 1.500-1.500z",
};
export function Batteries({ devices, paper = "#17171a", ink = "#ffffff", ...rest }: Base & { devices: Device[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <Frame label={`Batteries: ${devices.map((d) => `${d.name} ${d.level}%`).join(", ")}`} paper={paper} ink={ink} {...rest}>
      <div ref={ref} className="wdg-in" style={{ padding: u(9) }}>
        <div style={{ flex: 1, display: "flex", flexWrap: "wrap", alignContent: "space-evenly", justifyContent: "space-around", gap: `${u(5)} ${u(6)}` }}>
          {Array.from({ length: 4 }, (_, i) => {
            const d = devices[i];
            const c = d && d.level <= 20 && !d.charging ? "#ff453a" : "#32d158";
            return (
              <div key={i} style={{ textAlign: "center", width: u(36) }}>
                <svg viewBox="0 0 36 36" width="100%" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="18" cy="18" r="16" stroke="currentColor" strokeOpacity=".18" strokeWidth="3.600" />
                  {d && <><circle className="wdg-ring" cx="18" cy="18" r="16" pathLength="100" stroke={c} strokeWidth="3.600" strokeDasharray="100 100" strokeDashoffset={seen ? 100 - d.level : 99.9} transform="rotate(-90 18 18)" style={{ transitionDelay: `${i * 90}ms` }} /><g transform="translate(18 18) scale(.72) translate(-18 -18)"><path d={KIND[d.kind]} stroke="currentColor" strokeWidth="2" /></g>{d.charging && <path d="M19.500-1.500 14.500 4h3l-1 4.500 5-5.500h-3z" fill={c} stroke={paper} strokeWidth="1.600" paintOrder="stroke" />}</>}
                </svg>
                <p data-wide="" style={{ "--as": "block", fontWeight: 600, marginTop: u(4) } as CSSProperties}>{d ? `${d.level}%` : ""}</p>
              </div>
            );
          })}
        </div>
        <div data-tall="" style={{ flexDirection: "column", gap: u(5) }}>{devices.slice(0, 4).map((d) => <div key={d.name} style={{ display: "flex", justifyContent: "space-between" }}><p style={{ fontWeight: 600 }}>{d.name}</p><p style={{ opacity: 0.76 }}>{d.charging ? "Charging" : `${d.level}%`}</p></div>)}</div>
      </div>
    </Frame>
  );
}

/* ---------- Rings ---------- */
export type Ring = { label: string; value: number; goal: number; unit: string; color: string };
export function Rings({ rings, paper = "#0c0c0e", ink = "#ffffff", ...rest }: Base & { rings: Ring[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <Frame label={`Activity: ${rings.map((r) => `${r.label} ${r.value} of ${r.goal} ${r.unit}`).join(", ")}`} paper={paper} ink={ink} {...rest}>
      <div ref={ref} className="wdg-in" style={{ flexDirection: "row", alignItems: "center", gap: u(12), padding: u(9) }}>
        <svg viewBox="0 0 100 100" style={{ height: "100%", maxHeight: u(84), aspectRatio: 1, margin: "auto", flex: "0 1 auto", minWidth: 0 }} fill="none" strokeLinecap="round" aria-hidden="true">
          {rings.slice(0, 3).map((r, i) => {
            const part = r.value / r.goal;
            const c = 43 - i * 14.5;
            const turn = 2 * Math.PI * c;
            return (
              <g key={r.label} stroke={r.color} strokeWidth="12.500" transform="rotate(-90 50 50)">
                <circle cx="50" cy="50" r={c} strokeOpacity=".24" />
                <circle className="wdg-ring" cx="50" cy="50" r={c} strokeDasharray={`${turn} ${turn}`} strokeDashoffset={seen ? turn * (1 - Math.min(1, part)) : turn - 0.01} style={{ transitionDelay: `${i * 140}ms` }} />
              </g>
            );
          })}
        </svg>
        <div data-wide="" style={{ flex: "1 0 40%", flexDirection: "column", gap: u(7) }}>
          {rings.slice(0, 3).map((r) => <div key={r.label}><small>{r.label}</small><p style={{ color: r.color, fontWeight: 600, fontSize: u(13), whiteSpace: "nowrap" }}>{r.value}<span style={{ fontSize: u(8) }}>/{r.goal} {r.unit}</span></p></div>)}
        </div>
      </div>
    </Frame>
  );
}

/* ---------- Music ---------- */
export type MusicProps = Base & { title: string; artist: string; /** The cover: a picture, an svg or anything else. */ cover: ReactNode; /** Seconds. */ length: number; position?: number; defaultPlaying?: boolean; onToggle?: (playing: boolean) => void; onSkip?: (by: 1 | -1) => void; accent?: string };
export function Music({ title, artist, cover, length, position = 0, defaultPlaying = false, onToggle, onSkip, accent = "#ffd23f", paper = "#e6321b", ink = "#ffffff", ...rest }: MusicProps) {
  const [on, setOn] = useState(defaultPlaying);
  const [t, setT] = useState(position);
  useEffect(() => setT(position), [position, title]);
  useEffect(() => {
    if (!on) return;
    const i = setInterval(() => setT((x) => (x + 0.5) % length), 500);
    return () => clearInterval(i);
  }, [on, length]);
  const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const play = (
    <button type="button" className="wdg-b" aria-label={on ? "Pause" : "Play"} onClick={() => { setOn(!on); onToggle?.(!on); }}>
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d={on ? "M4 2.500h4.200v15H4zM11.800 2.500H16v15h-4.200z" : "M4.500 2v16L18 10z"} /></svg>
    </button>
  );
  const skip = (by: 1 | -1) => <button type="button" className="wdg-b" aria-label={by > 0 ? "Next" : "Back"} onClick={() => { setT(0); onSkip?.(by); }}><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path transform={by < 0 ? "matrix(-1 0 0 1 20 0)" : undefined} d="M1 3.500v13L10 10zM10 3.500v13L19 10z" /></svg></button>;
  const words = <div style={{ minWidth: 0 }}><p style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</p><small style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{artist}</small></div>;
  const bars = <svg viewBox="0 0 16 12" style={{ width: u(12), flex: "none", "--wdg-run": on ? "running" : "paused" } as CSSProperties} fill={accent} aria-hidden="true">{[0, 1, 2, 3].map((i) => <rect key={i} className="wdg-bar" style={{ animationDelay: `${i * -0.37}s`, animationDuration: `${0.7 + (i % 3) * 0.17}s` }} x={i * 4.3} y="0" width="2.600" height="12" rx="1.200" />)}</svg>;
  const art = (n: string) => <div style={{ width: n, aspectRatio: 1, flex: "none", borderRadius: u(6), overflow: "hidden", display: "grid", transition: "scale .6s cubic-bezier(.3,1.3,.5,1)", scale: on ? "1" : ".94" }}>{cover}</div>;
  return (
    <Frame label={`Music: ${title}, ${artist}`} paper={paper} ink={ink} {...rest}>
      <div className="wdg-in">
        <div data-small="" style={{ display: undefined, height: "100%" }}><div style={{ display: "flex", flexDirection: "column", height: "100%" }}><div style={{ display: "flex", justifyContent: "space-between" }}>{art(u(38))}{bars}</div><div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: u(4) }}>{words}{play}</div></div></div>
        <div data-wide="" style={{ height: "100%", gap: u(11), flexWrap: "wrap", alignItems: "center" }}>
          {art(u(80))}
          <div style={{ flex: "1 1 40%", minWidth: 0, height: "100%", maxHeight: u(80), display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: u(5), fontSize: u(9.5) }}>{words}{bars}</div>
            <div><div style={{ height: u(3), borderRadius: 9, overflow: "hidden", background: "color-mix(in srgb,currentColor 28%,transparent)" }}><i style={{ display: "block", height: "100%", width: "100%", background: "currentColor", transformOrigin: "0 0", transform: `scaleX(${t / length})`, transition: "transform .5s linear" }} /></div><div style={{ display: "flex", justifyContent: "space-between", marginTop: u(2) }}><small>{clock(t)}</small><small>{clock(length)}</small></div></div>
            <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>{skip(-1)}{play}{skip(1)}</div>
          </div>
        </div>
      </div>
    </Frame>
  );
}
