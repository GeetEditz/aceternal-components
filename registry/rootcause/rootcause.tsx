"use client";

/**
 * RootCause: why something broke, found by asking. One guess after another is checked and crossed out, until the real cause lights up all the way to the top.
 *
 * The idea comes from Root Cause Tree by affectUI. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export type Guess = { id: string; label: string; /** What was found when it was checked. */ found: string; /** This is the reason, or part of it. */ true?: boolean; children?: Guess[] };
export type RootCauseProps = {
  root: Guess;
  /** The order in which they are checked. */
  order: string[];
  /** Seconds for each check. */
  pace?: number;
  words?: { open: string; now: string; no: string; yes: string };
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rtc{box-sizing:border-box;width:100%;color:var(--rtc-i);background:var(--rtc-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.rtc *{box-sizing:border-box}
.rtc p,.rtc ul,.rtc ol{margin:0;padding:0;list-style:none}
:where(.rtc) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.rtc :focus-visible{outline:3px solid var(--rtc-i);outline-offset:2px}
.rtc-map{position:relative}.rtc-map svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.rtc-map path{fill:none;stroke-width:2.5;stroke:color-mix(in srgb,var(--rtc-i) 12%,transparent)}.rtc-map path[data-yes]{stroke:var(--rtc-a);stroke-width:4.5;transition:stroke-dashoffset .7s cubic-bezier(.4,0,.1,1)}
.rtc-card{all:unset;box-sizing:border-box;cursor:pointer;display:grid;align-content:center;gap:2px;padding:12px 16px;border-radius:18px;background:color-mix(in srgb,var(--rtc-i) 6%,var(--rtc-p));line-height:1.2;transition:background .35s,color .35s,opacity .3s,box-shadow .2s;min-height:76px}
.rtc-map>.rtc-card{position:absolute}
.rtc-card b{font-weight:650}.rtc-card span{font-size:15px}
.rtc-card[data-s=no]{opacity:.6}.rtc-card[data-s=no] b{text-decoration:line-through;text-decoration-thickness:2px}
.rtc-card[data-s=now]{box-shadow:inset 0 0 0 3px var(--rtc-i)}
.rtc-card[data-s=yes]{background:var(--rtc-a);color:#fff}
.rtc-card[aria-pressed=true]{box-shadow:0 0 0 3px var(--rtc-p),0 0 0 6px var(--rtc-i)}
.rtc ul{margin-left:16px!important;padding-left:18px!important;border-left:2.5px solid color-mix(in srgb,var(--rtc-i) 12%,transparent)}.rtc li{padding-top:8px}.rtc li .rtc-card,.rtc-first{width:100%;min-height:64px}
.rtc-say{margin-top:18px!important;min-height:50px;font-size:18px;line-height:1.35}.rtc-say b{font-weight:650}
@media (prefers-reduced-motion:reduce){.rtc,.rtc *{transition:none!important;animation:none!important}}
`;

/** Counts steps while the thing is on screen. With reduced motion it is at the end at once. */
function usePlay(ref: RefObject<HTMLElement | null>, steps: number, seconds: number) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step >= steps) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t: ReturnType<typeof setTimeout>;
    const eye = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (e!.isIntersecting) t = setTimeout(() => setStep((s) => (calm ? steps : s + 1)), calm ? 0 : seconds * 1000);
    });
    eye.observe(ref.current!);
    return () => {
      eye.disconnect();
      clearTimeout(t);
    };
  }, [ref, step, steps, seconds]);
  return Math.min(step, steps);
}

/** How wide the thing is now, in pixels. */
function useWidth(ref: RefObject<HTMLElement | null>, first = 860) {
  const [w, setW] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return w;
}

type Spot = { g: Guess; x: number; depth: number; up?: Spot };
export function RootCause({ root: top, order, pace = 1.1, words = { open: "Not checked", now: "Checking", no: "Not this", yes: "This is it" }, label = "Why it broke", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: RootCauseProps) {
  const root = useRef<HTMLElement>(null);
  const w = useWidth(root);
  const n = usePlay(root, order.length, pace);
  const [pick, setPick] = useState<string | null>(null);
  const over = n >= order.length;
  const spots = useMemo(() => {
    const out: Spot[] = [];
    let leaf = 0;
    const walk = (g: Guess, depth: number, up?: Spot): Spot => {
      const s: Spot = { g, x: 0, depth, up };
      out.push(s);
      const kids = (g.children ?? []).map((k) => walk(k, depth + 1, s));
      s.x = kids.length ? (kids[0]!.x + kids[kids.length - 1]!.x) / 2 : leaf++ + 0.5;
      return s;
    };
    walk(top, 0);
    return out;
  }, [top]);
  const leaves = spots.filter((s) => !s.g.children?.length).length;
  const wide = w / leaves >= 165;
  const has = (g: Guess): boolean => !!g.true || !!g.children?.some(has);
  const state = (g: Guess) => {
    const i = order.indexOf(g.id);
    if (over && has(g)) return "yes";
    if (i < 0) return "open";
    return i < n ? (has(g) ? "yes" : "no") : i === n ? "now" : "open";
  };
  const say = spots.find((s) => s.g.id === (pick ?? (over ? spots.find((q) => q.g.true)!.g.id : order[n])))!.g;
  const known = state(say) !== "open" && state(say) !== "now";
  const card = (g: Guess, style?: CSSProperties) => <button key={g.id} type="button" className={`rtc-card${g === top ? " rtc-first" : ""}`} data-s={g === top && !over ? "open" : state(g)} aria-pressed={pick === g.id} onClick={() => setPick(pick === g.id ? null : g.id)} style={style}><b>{g.label}</b><span>{g === top ? (over ? "Explained" : "Looking for the reason") : words[state(g) as keyof typeof words]}</span></button>;
  const tree = (g: Guess): ReactNode => <>{card(g)}{g.children ? <ul>{g.children.map((k) => <li key={k.id}>{tree(k)}</li>)}</ul> : null}</>;
  const cell = w / leaves;
  const cw = Math.min(250, cell - 14);
  const deep = Math.max(...spots.map((s) => s.depth));
  return (
    <section ref={root} aria-label={label} className={`rtc${className ? ` ${className}` : ""}`} style={{ "--rtc-i": ink, "--rtc-p": paper, "--rtc-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-rootcause" precedence="default">{CSS}</style>
      {wide ? (
        <div className="rtc-map" style={{ height: deep * 124 + 76 }}>
          <svg aria-hidden>{[false, true].map((hot) => spots.filter((s) => s.up && (!hot || has(s.g))).map((s) => {
            const [x0, y0, x1, y1] = [s.x * cell, s.depth * 124, s.up!.x * cell, (s.depth - 1) * 124 + 76];
            // Drawn from the cause upwards.
            return <path key={s.g.id + hot} data-yes={hot ? "" : undefined} d={`M${x0} ${y0}C${x0} ${y0 - 26} ${x1} ${y1 + 26} ${x1} ${y1}`} pathLength={hot ? 1 : undefined} style={hot ? { strokeDasharray: "1 1", strokeDashoffset: over ? 0 : 1, transitionDelay: `${(deep - s.depth) * 0.45}s` } : undefined} />;
          }))}</svg>
          {spots.map((s) => card(s.g, { left: s.x * cell - (s.depth ? cw : 290) / 2, top: s.depth * 124, width: s.depth ? cw : 290, transitionDelay: over && has(s.g) && s.up ? `${(deep - s.depth) * 0.3}s` : undefined }))}
        </div>
      ) : tree(top)}
      <p className="rtc-say" role="status"><b>{say.label}.</b> {known || pick === top.id ? say.found : `${words.now}…`}</p>
    </section>
  );
}
