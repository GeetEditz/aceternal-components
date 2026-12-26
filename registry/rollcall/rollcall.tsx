"use client";

/**
 * RollCall: a team that stands up. Portraits lie flat in the distance, tip up around the name of the team, and fall away over the top as the next ones come.
 *
 * The idea comes from the team on yodezeen.com. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export type RollCallTeam = { name: string; people: { name: string; /** An image that fills its space, upright. */ photo: ReactNode }[] };

export type RollCallProps = {
  teams: RollCallTeam[];
  /** How far you scroll for each group of portraits, in screen heights. */
  length?: number;
  /** Width of a portrait for a height of 1. */
  ratio?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rcl{box-sizing:border-box;width:100%;color:var(--rcl-i);background:var(--rcl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.rcl *{box-sizing:border-box}
.rcl p,.rcl ul,.rcl ol{margin:0;padding:0;list-style:none}
:where(.rcl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.rcl :focus-visible{outline:3px solid var(--rcl-i);outline-offset:2px}
.rcl{position:relative}.rcl-pin{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;perspective:1000px;perspective-origin:50% 50%}
.rcl-p{position:absolute;transform-origin:50% 50%;visibility:hidden;will-change:transform,opacity}.rcl-p>div{width:100%;height:100%;overflow:hidden}.rcl-p>div>*{display:block;width:100%;height:100%;object-fit:cover}.rcl-p span{position:absolute;left:0;top:calc(100% + 5px);font-weight:600;white-space:nowrap;opacity:0;transform:translateY(-5px);transition:opacity .2s,transform .25s}.rcl-p:hover{z-index:2}.rcl-p:hover span{opacity:1;transform:none}
.rcl h2{position:absolute;inset:0;margin:0;display:grid;place-items:center;text-align:center;font-size:clamp(44px,8.400vw,176px);line-height:.95;letter-spacing:-.055em;font-weight:700;pointer-events:none;transform:translateZ(1px);z-index:5}.rcl h2>span{display:block;max-width:8em;animation:rcl-t .6s cubic-bezier(.2,.9,.2,1)}@keyframes rcl-t{from{opacity:0;transform:translateY(.25em)}}
.rcl-n{position:absolute;left:0;right:0;bottom:10px;z-index:6;display:grid;justify-items:center}.rcl-n button{border:0;background:none;cursor:pointer;min-height:30px;padding:3px 16px;font-weight:600;color:color-mix(in srgb,var(--rcl-i) 68%,var(--rcl-p));transition:color .25s;text-shadow:0 0 10px var(--rcl-p),0 0 4px var(--rcl-p)}.rcl-n button[aria-current]{color:var(--rcl-i)}@media(hover:none){.rcl-n button{min-height:40px}}
.rcl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.rcl,.rcl *{transition:none!important;animation:none!important}}
@media (prefers-reduced-motion:reduce){.rcl-p{transition:opacity .3s!important}}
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

/** Places on the screen: middle across, middle down and width, all in percent. */
const WIDE: [number, number, number][] = [[7, 13, 7], [20, 6, 7.5], [13, 31, 9], [35, 15, 9.5], [49, 9, 9], [66, 27, 16], [82, 12, 7.5], [93, 8, 10], [22, 38, 6.5], [31, 37, 6.5], [43, 30, 7], [9, 56, 11.5], [21, 60, 6.5], [35, 66, 12], [51, 61, 6.5], [62, 49, 6.5], [77, 53, 6.5], [92, 45, 12.5], [6, 87, 6.5], [19, 85, 12.5], [44, 88, 9.5], [61, 77, 9], [73, 76, 7.5], [80, 90, 7], [91, 79, 13.5]];
const SLIM: [number, number, number][] = [[14, 12, 22], [46, 10, 26], [82, 15, 25], [22, 32, 28], [60, 31, 21], [89, 41, 24], [10, 52, 22], [40, 62, 26], [78, 66, 30], [16, 76, 28], [52, 83, 21], [86, 87, 22]];

export function RollCall({ teams, length = 2.3, ratio = 0.73, ink = "#ffffff", paper = "#000000", className, style }: RollCallProps) {
  const root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);
  const [w] = useSize(pin, [1280, 800]);
  const [team, setTeam] = useState(0);
  const spots = w < 700 ? SLIM : WIDE;
  // A large team comes in several groups.
  const groups = useMemo(() => teams.flatMap((t, k) => Array.from({ length: Math.ceil(t.people.length / spots.length) }, (_, g) => ({ team: k, people: t.people.slice(g * spots.length, (g + 1) * spots.length) }))), [teams, spots]);
  useEffect(() => {
    const el = root.current!, box = pin.current!, all = [...box.querySelectorAll<HTMLElement>(".rcl-p")].map((e) => ({ e, g: Number(e.dataset.g), late: ((Number(e.dataset.k) * 37) % 25) / 25, was: -9 }));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, now: number | null = null, last = 0;
    const draw = (t: number) => {
      const r = el.getBoundingClientRect(), H = box.clientHeight, goal = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - H))) * groups.length, dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      now = now === null || calm ? goal : now + (goal - now) * (1 - Math.exp(-dt * 8));
      const still = Math.abs(goal - now) < 0.0006;
      if (still) now = goal;
      for (const o of all) {
        // -1 lies in front of the screen, 0 stands, 1 has gone over the top.
        const p = now - o.g, a = Math.min(1, Math.max(0, (p - o.late * 0.09) / 0.36)), b = Math.min(1, Math.max(0, (p - 0.56 - o.late * 0.07) / 0.36)), q = b > 0 ? b ** 1.7 : -((1 - a) ** 1.7);
        if (o.was === q) continue;
        o.was = q;
        const s = o.e.style, far = Math.abs(q);
        s.visibility = far >= 1 ? "hidden" : "visible";
        if (far >= 1) continue;
        s.opacity = (1 - far).toFixed(3);
        s.transform = calm ? "none" : `translate3d(0,${(-q * H).toFixed(1)}px,${(-900 * far).toFixed(1)}px) rotateX(${(q * 70).toFixed(2)}deg)`;
      }
      setTeam(groups[Math.min(groups.length - 1, Math.floor(now + 0.04))]?.team ?? 0);
      raf = still ? 0 : requestAnimationFrame(draw);
      if (still) last = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    go();
    addEventListener("scroll", go, { passive: true, capture: true });
    addEventListener("resize", go);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", go, { capture: true }); removeEventListener("resize", go); };
  }, [groups]);
  const jump = (k: number) => { const el = root.current!, g = groups.findIndex((x) => x.team === k), room = el.offsetHeight - pin.current!.clientHeight; window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + ((g + 0.47) / groups.length) * room, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); };
  return (
    <section ref={root} className={`rcl${className ? ` ${className}` : ""}`} style={{ height: `${(1 + length * groups.length) * 100}vh`, "--rcl-i": ink, "--rcl-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-rollcall" precedence="default">{CSS}</style>
      <div ref={pin} className="rcl-pin">
        {groups.map((g, i) => g.people.map((p, k) => { const [x, y, wide] = spots[k]!; return <div key={`${i}-${k}`} className="rcl-p" data-g={i} data-k={k} aria-hidden style={{ left: `${x - wide / 2}%`, top: `${y}%`, width: `${wide}%`, aspectRatio: String(ratio), marginTop: `${(-wide / ratio / 2).toFixed(2)}%` }}><div>{p.photo}</div><span>{p.name}</span></div>; }))}
        <h2><span key={team}>{teams[team]?.name}</span></h2>
        {teams.length > 1 ? <nav className="rcl-n" aria-label="Teams">{teams.map((t, i) => <button key={t.name} type="button" aria-current={i === team ? "true" : undefined} onClick={() => jump(i)}>{t.name}</button>)}</nav> : null}
        <div className="rcl-sr">{teams.map((t) => <div key={t.name}><h3>{t.name}</h3><ul>{t.people.map((p, i) => <li key={i}>{p.name}</li>)}</ul></div>)}</div>
      </div>
    </section>
  );
}
