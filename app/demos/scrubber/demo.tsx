"use client";

import { useEffect, useRef, useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Scrubber, type ScrubberProps } from "@/registry/scrubber/scrubber";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const two = (n: number) => String(n).padStart(2, "0");
/* ---------- Scrubber: a film drawn from its own time ---------- */
const LONG = 96;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const tone = (t: number, stops: [number, string][]) => {
  let i = 0;
  while (i < stops.length - 2 && stops[i + 1]![0] <= t) i++;
  const [a, ca] = stops[i]!, [b, cb] = stops[i + 1]!;
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  const [x, y] = [hex(ca), hex(cb)];
  return `rgb(${x.map((v, k) => Math.round(v + (y[k]! - v) * p)).join()})`;
};
const ramp = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
function Film({ t }: { t: number }) {
  const sun = (t - 2) / 74;
  const sx = 24 + sun * 272, sy = 104 - Math.sin(sun * Math.PI) * 82;
  const rain = ramp(t, 51, 55) * (1 - ramp(t, 64, 68));
  const night = ramp(t, 76, 84);
  const lit = ramp(t, 79, 82);
  const swim = ramp(t, 14, 44);
  const there = swim < 0.5 ? swim * 2 : 2 - swim * 2;
  const shade = (sx - 160) * -0.32;
  const wall = tone(t, [[0, "#3b3f78"], [10, "#ffd0b0"], [20, "#ffffff"], [50, "#ffffff"], [55, "#c3ccd6"], [66, "#c3ccd6"], [71, "#ffc79a"], [78, "#6d5f9c"], [86, "#363b7c"]]);
  const dark = tone(t, [[0, "#23264f"], [12, "#c98f78"], [24, "#c9d3dc"], [50, "#c9d3dc"], [55, "#97a3b0"], [66, "#97a3b0"], [71, "#d98a5e"], [79, "#473f78"], [86, "#22265a"]]);
  const glass = lit > 0 ? tone(t, [[79, "#2b2f66"], [82, "#ffd05a"]]) : tone(t, [[0, "#1a1d45"], [14, "#6fa9c9"], [50, "#4f9ecf"], [55, "#5d7288"], [66, "#5d7288"], [71, "#e0744a"], [79, "#2b2f66"]]);
  const pool = tone(t, [[0, "#1b2a6b"], [12, "#3f8fd0"], [22, "#19b4e6"], [50, "#19b4e6"], [55, "#3f7f9f"], [66, "#3f7f9f"], [71, "#2f7fc0"], [80, "#2435a0"], [86, "#2c49e0"]]);
  const tree = tone(t, [[0, "#12163a"], [18, "#1c5a48"], [50, "#1c5a48"], [56, "#2c4f52"], [70, "#3d3140"], [80, "#14173f"]]);
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="180" fill={tone(t, [[0, "#20265c"], [7, "#ff8d6b"], [15, "#ffc27a"], [23, "#9fdcff"], [30, "#6cc4ff"], [50, "#6cc4ff"], [55, "#8696a8"], [66, "#8696a8"], [71, "#ff8242"], [78, "#4a3d96"], [86, "#12163f"]])} />
      <circle cx={sx} cy={sy} r="19" fill={tone(t, [[0, "#ff5a2e"], [24, "#fff4cf"], [60, "#fff4cf"], [71, "#ffe04a"]])} opacity={1 - rain} />
      {night > 0 && <g fill="#fff" opacity={night}>{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(i * 73 + 11) % 320} cy={(i * 41 + 7) % 70} r={i % 5 ? 0.7 : 1.2} />)}<circle cx="262" cy="30" r="11" /></g>}
      <path d="M0 112 62 74l44 26 60-40 70 44 38-20 46 28v10H0z" fill={tone(t, [[0, "#191e50"], [10, "#d9705c"], [22, "#4c8fb0"], [50, "#4c8fb0"], [55, "#6d7d8f"], [66, "#6d7d8f"], [71, "#c2503c"], [80, "#262a68"]])} />
      <rect y="112" width="320" height="68" fill={tone(t, [[0, "#2a2f66"], [12, "#e8b08e"], [24, "#f0e6d2"], [50, "#f0e6d2"], [55, "#a9b0b4"], [66, "#a9b0b4"], [71, "#f0a878"], [80, "#3b3a78"], [86, "#252a62"]])} />
      {[22, 36, 297].map((x, i) => <path key={x} d={`M${x} ${46 + i * 6}q9 34 7 ${68 - i * 6}h-14q-2-34 7-${68 - i * 6}z`} fill={tree} />)}
      <path d={`M70 130h206l${shade.toFixed(1)} 9H${(70 + shade).toFixed(1)}z`} fill="#000" opacity={0.22 * (1 - rain) * (1 - night)} />
      <path d="M150 58h112v30H150z" fill={wall} /><path d="M160 64h62v20h-62z" fill={glass} /><path d="M190 64v20M206 64v20" stroke={wall} strokeWidth="1.500" /><path d="M262 58h10v72h-10z" fill={dark} />
      <path d="M62 88h214v6H62z" fill={wall} /><path d="M62 94h214v3H62z" fill={dark} /><path d="M82 97h180v33H82z" fill={glass} />
      <path d="M208 97h54v33h-54z" fill={wall} /><path d="M218 104h16v26h-16z" fill="#ff5a2e" />
      {lit > 0 && <g opacity={lit}><path d="M112 97v9" stroke="#17171a" strokeWidth="1" /><path d="M106 110a6 6 0 0 1 12 0z" fill="#ff5a2e" /></g>}
      <path d="M130 122h32v3h-32zM133 125v5M159 125v5" fill="#17171a" stroke="#17171a" strokeWidth="1.500" /><path d="M114 97v33M146 97v33M178 97v33" stroke={wall} strokeWidth="1.800" /><path d="M66 97h3v33h-3z" fill={dark} />
      <path d="M52 142h196l28 28H24z" fill={wall} /><path d="M56 145h188l22 22H34z" fill={pool} />
      <g stroke="#fff" strokeWidth="1.200" strokeLinecap="round" opacity={0.6 - night * 0.2}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${(60 + ((i * 53) % 160) + Math.sin(t * 1.1 + i) * 6).toFixed(1)} ${149 + ((i * 7) % 16)}h${9 + (i % 3) * 6}`} />)}</g>
      {swim > 0 && swim < 1 && <g transform={`translate(${(72 + there * 150).toFixed(1)} 157)`}><path d={swim < 0.5 ? "M-5-1-24-5M-5 2-24 6" : "M5-1 24-5M5 2 24 6"} stroke="#fff" strokeWidth="1.500" strokeLinecap="round" /><circle r="4" fill="#ff5a2e" /></g>}
      {rain > 0 && <g stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity={rain * 0.62}>{Array.from({ length: 70 }, (_, i) => { const a = (i * 0.61803) % 1, c = (i * 0.75488) % 1; const y = (a * 210 + t * (230 + (i % 4) * 25)) % 210; return <path key={i} d={`M${(c * 370 - y * 0.2).toFixed(1)} ${(y - 16).toFixed(1)}l-2.200 11`} />; })}</g>}
    </svg>
  );
}
const CH = [{ at: 0, title: "First light" }, { at: 13, title: "Forty lengths" }, { at: 34, title: "Noon" }, { at: 50, title: "Rain" }, { at: 67, title: "Golden hour" }, { at: 80, title: "Lights on" }];
const HEAT = [0.5, 0.2, 0.24, 0.62, 0.4, 0.2, 0.16, 0.22, 0.14, 0.3, 0.95, 0.58, 0.28, 0.2, 0.36, 0.44, 0.66, 1, 0.72, 0.3];
function Player(look: Partial<ScrubberProps>) {
  const [t, setT] = useState(24);
  const [on, setOn] = useState(false);
  const [held, setHeld] = useState(false);
  const now = useRef(24);
  useEffect(() => {
    if (!on || held) return;
    let f = 0, last = 0;
    const tick = (n: number) => {
      if (last) now.current = Math.min(LONG, now.current + (n - last) / 1000);
      last = n;
      setT(now.current);
      if (now.current >= LONG) return setOn(false);
      f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [on, held]);
  const clock = (s: number) => `${Math.floor(s / 60)}:${two(Math.floor(s % 60))}`;
  const flip = () => { if (now.current >= LONG) now.current = 0; setOn(!on); };
  return (
    <div style={{ background: "#0c0c0e", borderRadius: 22, overflow: "hidden", color: "#fff" }}>
      <div onClick={flip} style={{ aspectRatio: "16/9", cursor: "pointer" }}><Film t={t} /></div>
      <div style={{ padding: "4px 20px 16px" }}>
        <Scrubber label="The film" duration={LONG} value={t} loaded={74} chapters={CH} replayed={HEAT} step={1.5} preview={(s) => <Film t={s} />} {...look} onChange={(s, end) => { now.current = s; setT(s); setHeld(!end); }} />
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button type="button" aria-label={on ? "Pause" : "Play"} onClick={flip} className="scr-play" style={{ width: 48, height: 48, flex: "none", borderRadius: "50%", display: "grid", placeItems: "center", background: "#fff", color: "#0c0c0e", cursor: "pointer" }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d={on ? "M5 3.500h3.500v13H5zM11.500 3.500H15v13h-3.500z" : "M6 3.200v13.600L17 10z"} /></svg>
          </button>
          <span style={{ fontSize: 15, fontVariantNumeric: "tabular-nums" }}>{clock(t)} <span style={{ opacity: 0.66 }}>/ {clock(LONG)}</span></span>
          <span style={{ fontSize: 15, opacity: 0.8 }}>{CH.findLast((c) => c.at <= t)!.title}</span>
        </div>
      </div>
    </div>
  );
}
const TALK = [{ at: 0, title: "Hello" }, { at: 210, title: "How it began" }, { at: 890, title: "The hard year" }, { at: 1540, title: "What we changed" }, { at: 2160, title: "Questions" }];
function Bar({ start, ...look }: { start: number; duration: number } & Partial<ScrubberProps>) {
  const [t, setT] = useState(start);
  const clock = (s: number) => `${Math.floor(s / 60)}:${two(Math.floor(s % 60))}`;
  return (
    <div>
      <Scrubber value={t} {...look} onChange={setT} />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontVariantNumeric: "tabular-nums" }}><span>{clock(t)}</span><span>{clock(look.duration)}</span></div>
    </div>
  );
}

const VARIANTS = ["default", "blue", "light", "plain"] as const;
export function ScrubberDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", justifyItems: "center", padding: 16, background: v === "plain" ? "#ffd23f" : "#ffffff", color: "#0c0c0e", fontFamily: SANS }}>
      <style>{".scr-play:focus-visible{outline:3px solid #fff;outline-offset:3px}"}</style>
      <div style={{ width: "min(820px, 100%, 128vh)" }}>
        {v === "default" ? <Player /> : null}
        {v === "blue" ? <Player accent="#4d7dff" step={0.75} replayed={undefined} /> : null}
        {v === "light" ? <Bar start={1012} duration={2460} loaded={1700} chapters={TALK} label="The talk" ink="#0c0c0e" paper="#ffffff" accent="#0c0c0e" /> : null}
        {v === "plain" ? <Bar start={58} duration={184} replayed={HEAT} ink="#111111" paper="#ffd23f" accent="#111111" /> : null}
      </div>
    </main>
  );
}
