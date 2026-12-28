"use client";

/**
 * Trail: a line that draws itself down the page in wide swings and loops. Where it reaches a title, the words part, a sticker jumps in between and a note pops up.
 *
 * The idea comes from the services on two26.studio. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export type TrailStop = { /** The words on the left and on the right of the line. The right one can be left out. */ title: [string, string?]; note?: string; /** What jumps in between the words, square. */ icon: ReactNode };

export type TrailProps = {
  stops: TrailStop[];
  /** The words at the top. */
  title?: string;
  label?: string;
  /** Font for the titles. Something narrow and heavy looks best. */
  font?: string;
  /** How thick the line is, on a screen 1440 pixels wide. */
  thick?: number;
  /** Where on the screen the line is being drawn, from 0 at the top to 1. */
  at?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.trl{box-sizing:border-box;width:100%;color:var(--trl-i);background:var(--trl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.trl *{box-sizing:border-box}
.trl p,.trl ul,.trl ol{margin:0;padding:0;list-style:none}
:where(.trl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.trl :focus-visible{outline:3px solid var(--trl-i);outline-offset:2px}
.trl{position:relative;overflow:clip;container-type:inline-size}.trl h2,.trl h3{font-family:var(--trl-f);font-weight:700;text-transform:uppercase;letter-spacing:-.025em;margin:0}
.trl-h{display:grid;grid-template-columns:1fr 2fr;gap:20px;padding:clamp(24px,3vw,44px) clamp(18px,1.500cqw,28px) 0}.trl-h p{font-weight:600;font-size:17px}.trl-h h2{font-size:clamp(60px,7.400cqw,130px);line-height:1;max-width:5.500em}@container(max-width:820px){.trl-h{display:block}.trl-h h2{margin-top:14px}}
.trl-f{position:relative}.trl-f>svg{position:absolute;left:0;top:0;overflow:visible}
.trl-s{position:absolute;width:0;height:0;color:var(--trl-a)}.trl-s h3{font-size:var(--f);line-height:1}.trl-s h3>span{position:absolute;top:0;white-space:nowrap;transition:transform .6s cubic-bezier(.3,1.550,.4,1)}.trl-l{right:0;transform:translate(-.09em,-50%)}.trl-r{left:0;transform:translate(.09em,-50%)}.trl-s[data-on] .trl-l{transform:translate(calc(var(--k)*-.6),-50%)}.trl-s[data-on] .trl-r{transform:translate(calc(var(--k)*.6),-50%)}
.trl-s[data-now] .trl-l{transform:translate(calc(var(--k)*-.72),-50%)}.trl-s[data-now] .trl-r{transform:translate(calc(var(--k)*.72),-50%)}
.trl-i{position:absolute;width:var(--k);height:var(--k);left:calc(var(--k)/-2);top:calc(var(--k)/-2);transform:scale(0) rotate(-50deg);transition:transform .65s cubic-bezier(.3,1.700,.4,1);z-index:2}.trl-s[data-on] .trl-i{transform:none}.trl-s[data-now]{z-index:3}.trl-s[data-now] .trl-i{transform:scale(1.280)}
.trl-i>div{width:100%;height:100%;--o:color-mix(in srgb,var(--trl-a) 30%,var(--trl-p));filter:drop-shadow(3px 0 0 var(--o)) drop-shadow(-3px 0 0 var(--o)) drop-shadow(0 3px 0 var(--o)) drop-shadow(0 -3px 0 var(--o))}.trl-i>div>*{width:100%;height:100%;display:block}.trl-s[data-on] .trl-i>div{animation:trl-w 1.200s infinite}@keyframes trl-w{0%,24.900%{transform:rotate(-3deg)}25%,49.900%{transform:rotate(2deg) translateY(-1px)}50%,74.900%{transform:rotate(-1deg) scale(1.020)}75%,to{transform:rotate(4deg)}}
.trl .trl-n{position:absolute;left:var(--nx);top:calc(var(--f)*.5 + var(--ny));width:max-content;max-width:var(--nw);padding:12px 22px;border:1.500px solid var(--trl-a);border-radius:32px;background:color-mix(in srgb,#fff 82%,var(--trl-p));color:color-mix(in srgb,var(--trl-a) 84%,#000);font-weight:550;letter-spacing:-.025em;line-height:1.25;text-align:left;transform:rotate(-26deg) scale(0);transform-origin:8% 0;transition:transform .6s .08s cubic-bezier(.3,1.500,.4,1);z-index:1}.trl-s[data-on] .trl-n{transform:rotate(-5deg)}.trl-s[data-now] .trl-n{transform:translateY(calc(var(--k)*.13)) rotate(-5deg) scale(var(--ns))}
@media (prefers-reduced-motion:reduce){.trl,.trl *{transition:none!important;animation:none!important}}
`;

/** How large the thing is now, in pixels. */
function useSize(ref: RefObject<HTMLElement | null>, first: [number, number]) {
  const [s, set] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set([Math.round(e!.contentRect.width), Math.round(e!.contentRect.height)]));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return s;
}

type Way = { wide: number; first: number; every: number; tall: number; start: string; stops: [number, number][]; legs: number[][] };
/** The line, drawn on a screen 1440 wide. Seven stops, then it starts over. Each leg leads from one stop to the next. */
const WIDE: Way = {
  wide: 1440, first: 170, every: 2080, tall: 215, start: "M1408 24C1290 28 1125 78 1030 170",
  stops: [[1030, 170], [430, 470], [760, 765], [1190, 1045], [560, 1345], [1040, 1640], [390, 1945]],
  legs: [
    [945, 252, 895, 345, 950, 392, 1000, 432, 1072, 392, 1050, 318, 1028, 256, 915, 232, 795, 246, 640, 266, 475, 360, 430, 470],
    [405, 555, 440, 586, 530, 594, 670, 607, 728, 650, 760, 765],
    [788, 862, 862, 888, 965, 880, 1090, 868, 1190, 915, 1190, 1045],
    [1190, 1135, 1060, 1158, 950, 1195, 862, 1226, 800, 1256, 712, 1208, 632, 1166, 560, 1220, 560, 1345],
    [560, 1440, 650, 1488, 785, 1490, 940, 1492, 1040, 1520, 1040, 1640],
    [1040, 1738, 930, 1752, 800, 1748, 610, 1742, 340, 1702, 332, 1588, 328, 1508, 420, 1486, 452, 1556, 490, 1650, 450, 1810, 390, 1945],
    [340, 2058, 520, 2082, 720, 2084, 930, 2086, 1138, 2146, 1030, 2250],
  ],
};
/** The same for a phone, 390 wide. */
const SLIM: Way = {
  wide: 390, first: 92, every: 1680, tall: 200, start: "M378 12C300 14 222 40 212 92",
  stops: [[212, 92], [172, 332], [208, 572], [188, 812], [212, 1052], [178, 1292], [200, 1532]],
  legs: [
    [196, 182, 62, 178, 54, 236, 48, 290, 172, 268, 172, 332],
    [172, 412, 215, 446, 275, 458, 352, 472, 366, 400, 314, 396, 262, 394, 208, 488, 208, 572],
    [208, 662, 82, 640, 56, 704, 40, 756, 188, 746, 188, 812],
    [188, 896, 330, 878, 338, 942, 344, 994, 212, 984, 212, 1052],
    [212, 1132, 172, 1164, 112, 1176, 36, 1190, 22, 1120, 72, 1115, 124, 1112, 178, 1208, 178, 1292],
    [178, 1376, 330, 1362, 338, 1424, 344, 1476, 200, 1466, 200, 1532],
    [200, 1622, 56, 1610, 52, 1668, 48, 1722, 236, 1700, 212, 1772],
  ],
};

export function Trail({ stops, title, label, font, thick = 17, at = 0.68, ink = "#0b0a09", paper = "#f7eee7", accent = "#ff5400", className, style }: TrailProps) {
  const field = useRef<HTMLDivElement>(null), line = useRef<SVGPathElement>(null);
  const [w] = useSize(field, [1280, 0]);
  const small = w < 820, way = small ? SLIM : WIDE, n = stops.length;
  const { d, parts, spots, high } = useMemo(() => {
    const k = w / way.wide, num = (v: number) => +(v * k).toFixed(1), list: string[] = [];
    const p = Array.from({ length: n }, (_, i) => ({ x: num(way.stops[i % 7]![0]), y: num(way.stops[i % 7]![1] + Math.floor(i / 7) * way.every) }));
    let s = way.start.replace(/[\d.]+/g, (v) => String(num(Number(v))));
    list.push(s);
    for (let i = 1; i < n; i++) {
      const leg = way.legs[(i - 1) % 7]!, down = Math.floor((i - 1) / 7) * way.every;
      s += `C${leg.map((v, q) => num(q % 2 ? v + down : v)).join(" ")}`;
      list.push(s);
    }
    const z = p[n - 1]!, end = way.tall * k;
    const [px, py] = [way.legs[(n + 5) % 7]!.at(-4)!, way.legs[(n + 5) % 7]!.at(-3)!].map((v) => v * k), lean = n > 1 ? (z.x - px!) / Math.max(1, z.y - (py! + Math.floor((n - 2) / 7) * way.every * k)) : -0.8;
    return { d: `${s}C${(z.x + lean * end * 0.45).toFixed(1)} ${(z.y + end * 0.45).toFixed(1)} ${(z.x * 0.6).toFixed(1)} ${(z.y + end * 0.72).toFixed(1)} ${num(small ? 12 : 32)} ${(z.y + end * 0.75).toFixed(1)}`, parts: list, spots: p, high: Math.round(z.y + end) };
  }, [n, w, way, small]);
  useEffect(() => {
    const el = line.current!, box = field.current!, marks = [...box.querySelectorAll<HTMLElement>(".trl-s")];
    const probe = document.createElementNS("http://www.w3.org/2000/svg", "path"), len = (s: string) => { probe.setAttribute("d", s); return probe.getTotalLength(); };
    // How long the line is at each stop, so that it reaches a title exactly when the title is where you look.
    const stopAt = parts.map(len), all = len(d), ys = [0, ...spots.map((s) => s.y), high * 0.985], ls = [0, ...stopAt, all];
    el.style.strokeDasharray = `${all} ${all}`;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.strokeDashoffset = "0"; el.style.opacity = "1"; marks.forEach((m) => m.setAttribute("data-on", "")); return; }
    let raf = 0, now: number | null = null, last = 0;
    const draw = (t: number) => {
      const y = innerHeight * at - box.getBoundingClientRect().top, found = ys.findIndex((v) => v > y), i = found < 0 ? ys.length - 1 : Math.max(1, found), f = Math.max(0, Math.min(1, (y - ys[i - 1]!) / (ys[i]! - ys[i - 1]!))), goal = ls[i - 1]! + (ls[i]! - ls[i - 1]!) * f, dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      now = now === null ? goal : now + (goal - now) * (1 - Math.exp(-dt * 8));
      const still = Math.abs(goal - now) < 0.4;
      if (still) now = goal;
      el.style.strokeDashoffset = (all - now).toFixed(1);
      el.style.opacity = now < 1 ? "0" : "1";
      const reached = stopAt.filter((v) => now! >= v - 30).length;
      marks.forEach((m, k) => { m.toggleAttribute("data-on", k < reached); m.toggleAttribute("data-now", k === reached - 1); });
      raf = still ? 0 : requestAnimationFrame(draw);
      if (still) last = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    go();
    addEventListener("scroll", go, { passive: true, capture: true });
    addEventListener("resize", go);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", go, { capture: true }); removeEventListener("resize", go); };
  }, [d, parts, spots, high, at]);
  const k = w / way.wide, f = small ? Math.min(56, 42 * k) : 80 * k, icon = small ? 74 : 112 * k, noteWide = small ? 250 : 300, grow = small ? 1 : 1.14, stroke = small ? Math.max(9, thick * 0.62) : thick * k;
  // Each note is made exactly as wide as its text needs, so no box has empty room on one side.
  useEffect(() => {
    const fit = () => field.current?.querySelectorAll<HTMLElement>(".trl-n").forEach((el) => {
      el.style.width = "";
      const tall = el.offsetHeight;
      let least = 60, most = el.offsetWidth;
      while (most - least > 1) { const mid = (least + most) >> 1; el.style.width = `${mid}px`; if (el.offsetHeight > tall || el.scrollWidth > el.clientWidth) least = mid; else most = mid; }
      el.style.width = `${most + 1}px`;
      const x = Number(el.dataset.x);
      el.style.setProperty("--nx", `${Math.round(Math.min(small ? -most / 2 + 10 : icon * 0.5, w - (small ? 14 : 24) - x - most * grow))}px`);
    });
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => { live = false; };
  }, [w, small, icon, grow, stops]);
  const knob = (x: number, y: number, side: number) => { const h = stroke * 1.25; return <g transform={`translate(${x} ${y})`} stroke="none"><ellipse cx={side * h * 0.42} rx={h * 0.62} ry={h} fill={ink} /><ellipse rx={h * 0.62} ry={h} fill={accent} stroke={ink} strokeWidth={2} /></g>; };
  const ends = d.match(/[\d.-]+/g)!.map(Number);
  return (
    <section className={`trl${className ? ` ${className}` : ""}`} style={{ "--trl-i": ink, "--trl-p": paper, "--trl-a": accent, "--trl-f": font ?? "inherit", ...style } as CSSProperties}>
      <style href="aceternal-trail" precedence="default">{CSS}</style>
      {title || label ? <div className="trl-h"><p>{label}</p>{title ? <h2>{title}</h2> : null}</div> : null}
      <div ref={field} className="trl-f" style={{ height: high, "--f": `${f.toFixed(1)}px`, "--k": `${icon.toFixed(1)}px`, "--nw": `${noteWide}px`, "--ns": grow, "--ny": small ? "20px" : "22px" } as CSSProperties}>
        <svg width={w} height={high} fill="none" strokeLinecap="round" strokeWidth={stroke} aria-hidden><path d={d} stroke={accent} strokeOpacity=".28" /><path ref={line} d={d} stroke={accent} style={{ opacity: 0 }} />{knob(ends[0]!, ends[1]!, 1)}{knob(ends.at(-2)!, ends.at(-1)!, -1)}</svg>
        {stops.map((s, i) => (
          <div key={i} className="trl-s" style={{ left: spots[i]!.x, top: spots[i]!.y }}>
            <h3><span className="trl-l">{s.title[0]}</span>{s.title[1] ? <>{" "}<span className="trl-r">{s.title[1]}</span></> : null}</h3>
            <div className="trl-i" aria-hidden><div>{s.icon}</div></div>
            {s.note ? <p className="trl-n" data-x={spots[i]!.x} style={{ "--nx": `${Math.round(Math.min(small ? -60 : icon * 0.5, w - (small ? 14 : 24) - spots[i]!.x - noteWide * grow))}px` } as CSSProperties}>{s.note}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
