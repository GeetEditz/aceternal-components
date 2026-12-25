"use client";

/**
 * Bracket: the best of four or eight, found two at a time. Each winner slides along the line into the
 * next round. Press a match to see both and why one was better.
 *
 * The idea comes from Judge Bracket by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type Entry = { id: string; name: string; /** A sentence shown when its match is open. */ text?: string };
export type Match = { /** Id of the winner. */ winner: string; why: string };
export type BracketProps = {
  /** Four or eight, in the order they meet. */
  entries: Entry[];
  /** Results so far, first round first, then the next rounds. */
  matches: Match[];
  /** Seconds for each match when it plays by itself. 0 shows all results at once. */
  seconds?: number;
  rounds?: string[];
  onDone?: (winner: Entry) => void;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.brk{container-type:inline-size;width:100%;max-width:860px;color:var(--brk-i);background:var(--brk-p)}
.brk-map{position:relative;height:calc(var(--brk-n)*56px + 38px)}
.brk-map svg{position:absolute;inset:38px 0 0;width:100%;height:calc(100% - 38px);overflow:visible;pointer-events:none}
.brk-map path{fill:none;stroke:color-mix(in srgb,var(--brk-i) 18%,var(--brk-p));stroke-width:2;vector-effect:non-scaling-stroke}
.brk-map path[data-won]{stroke:var(--brk-a);stroke-width:4;stroke-dasharray:1;stroke-dashoffset:1;animation:brk-l .5s cubic-bezier(.5,0,.2,1) forwards}
@keyframes brk-l{to{stroke-dashoffset:0}}
.brk-map h3{position:absolute;top:0;margin:0;font-size:15px;font-weight:500;color:color-mix(in srgb,var(--brk-i) 66%,var(--brk-p))}
.brk-one{all:unset;position:absolute;box-sizing:border-box;border-radius:14px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.brk-one:focus-visible{outline:3px solid var(--brk-i);outline-offset:3px;z-index:2}
.brk-one[data-now]{box-shadow:0 0 0 3px var(--brk-a)}
.brk-one span{position:absolute;left:0;right:0;height:46px;box-sizing:border-box;padding:0 14px;border-radius:11px;display:flex;align-items:center;font-size:16px;font-weight:600;letter-spacing:-.015em;background:color-mix(in srgb,var(--brk-i) 7%,var(--brk-p));transition:opacity .3s,background-color .3s,color .3s}
.brk-one span>em{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.brk-one span[data-empty]{background:none;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--brk-i) 16%,var(--brk-p))}
.brk-one span[data-out]{opacity:.42}
.brk-one span[data-in]{background:var(--brk-a);color:var(--brk-t)}
.brk-one span[data-new]{animation:brk-i .6s cubic-bezier(.3,1.15,.4,1)}
@keyframes brk-i{from{transform:translateX(calc(-100% - 28px))}}
.brk-one[aria-pressed=true]:not([data-now]){box-shadow:0 0 0 2px var(--brk-i)}
.brk-why{margin-top:18px;padding-top:18px;border-top:1px solid color-mix(in srgb,var(--brk-i) 13%,transparent);display:grid;grid-template-columns:1fr 1fr;gap:14px 24px;min-height:150px;align-content:start}
.brk-why h4{margin:0 0 4px;font-size:17px;font-weight:650;letter-spacing:-.015em}
.brk-why p{margin:0;font-size:16px;line-height:1.42}
.brk-why div[data-out]{opacity:.62}
.brk-why>p{grid-column:1/-1;font-weight:550}
@container (max-width:520px){.brk-one span{padding:0 8px;font-size:14px;letter-spacing:-.025em}.brk-map h3{font-size:14px}}
@media (prefers-reduced-motion:reduce){.brk *{transition:none!important;animation-duration:.01ms!important}}
`;

export function Bracket({ entries, matches, seconds = 1.8, rounds, onDone, label = "Bracket", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: BracketProps) {
  const n = entries.length;
  const deep = Math.log2(n);
  const names = rounds ?? ["Last 8", "Last 4", "Final", "Best"].slice(3 - deep);
  const [shown, setShown] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const played = seconds ? Math.min(shown, matches.length) : matches.length;
  const done = useRef(onDone);
  useEffect(() => void (done.current = onDone));

  useEffect(() => {
    if (!seconds) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setShown(matches.length), 0);
      return () => clearTimeout(t);
    }
    if (shown >= matches.length) return;
    let t: ReturnType<typeof setTimeout>;
    const eye = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (e!.isIntersecting) t = setTimeout(() => setShown((s) => s + 1), seconds * 1000);
    });
    eye.observe(root.current!);
    return () => {
      eye.disconnect();
      clearTimeout(t);
    };
  }, [shown, seconds, matches.length]);

  const by = (id: string) => entries.find((e) => e.id === id)!;
  // Who stands where: round 0 is everybody, every later round the winners so far.
  const table: (Entry | null)[][] = [entries];
  const starts: number[] = [];
  for (let r = 0, m = 0; r < deep; r++) {
    starts.push(m);
    const size = n >> (r + 1);
    table.push(Array.from({ length: size }, (_, i) => (m + i < played ? by(matches[m + i]!.winner) : null)));
    m += size;
  }
  const last = table[deep]![0];
  useEffect(() => {
    if (last) done.current?.(last);
  }, [last]);

  const cols = deep + 1;
  const gap = 28;
  const h = n * 56;
  const y = (r: number, i: number) => ((i + 0.5) * h) / (n >> r);
  const open = pick ?? Math.min(played, matches.length - 1);
  const round = starts.findLastIndex((s) => open >= s);
  const pair = [0, 1].map((k) => table[round]![(open - starts[round]!) * 2 + k]);
  const verdict = open < played ? matches[open]! : null;
  const left = (r: number) => `calc((100% + ${gap}px)/${cols}*${r})`;
  const wide = `calc((100% + ${gap}px)/${cols} - ${gap}px)`;

  return (
    <section ref={root} aria-label={label} className={`brk${className ? ` ${className}` : ""}`} style={{ "--brk-i": ink, "--brk-p": paper, "--brk-a": accent, "--brk-t": "#ffffff", "--brk-n": n, ...style } as CSSProperties}>
      <style href="aceternal-bracket" precedence="default">{CSS}</style>
      <div className="brk-map">
        {names.slice(0, cols).map((t, r) => <h3 key={t} style={{ left: left(r) }}>{t}</h3>)}
        {table.slice(0, -1).flatMap((row, r) => row.map((e, i) => {
          const m = starts[r]! + (i >> 1);
          const won = m < played && e?.id === matches[m]!.winner;
          const [a, b] = [y(r, i), y(r + 1, i >> 1)];
          return (
            <svg key={`${r}-${i}`} style={{ left: `calc((100% + ${gap}px)/${cols}*${r + 1} - ${gap}px)`, right: "auto", width: gap, zIndex: won ? 1 : 0 }} viewBox={`0 0 ${gap} ${h}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={`M0 ${a}H${gap / 2}V${b}H${gap}`} />
              {won ? <path data-won="" pathLength={1} d={`M0 ${a}H${gap / 2}V${b}H${gap}`} /> : null}
            </svg>
          );
        }))}
        {table.slice(0, -1).flatMap((row, r) => Array.from({ length: row.length / 2 }, (_, i) => {
          const m = starts[r]! + i;
          const two = [row[i * 2], row[i * 2 + 1]];
          const [top, end] = [y(r, i * 2), y(r, i * 2 + 1)];
          return (
            <button key={m} type="button" className="brk-one" data-now={(seconds && m === played) || undefined} aria-pressed={open === m} disabled={!two[0] || !two[1]} aria-label={two[0] && two[1] ? `${two[0].name} against ${two[1].name}${m < played ? `, ${by(matches[m]!.winner).name} won` : ""}` : "Not yet known"} onClick={() => setPick(m)} style={{ left: left(r), width: wide, top: 38 + top - 23, height: end - top + 46 }}>
              {two.map((e, k) => <span key={k} data-new={(e && r > 0) || undefined} data-empty={!e || undefined} data-out={(m < played && e && e.id !== matches[m]!.winner) || undefined} style={k ? { bottom: 0 } : { top: 0 }}><em>{e?.name}</em></span>)}
            </button>
          );
        }))}
        <div className="brk-one" style={{ left: left(deep), width: wide, top: 38 + h / 2 - 23, height: 46, cursor: "auto" }}>
          <span data-empty={!last || undefined} data-in={last ? "" : undefined} data-new={last ? "" : undefined}><em>{last?.name}</em></span>
        </div>
      </div>
      <div className="brk-why" aria-live="polite">
        {pair.map((e, i) => (e ? <div key={e.id} data-out={(verdict && verdict.winner !== e.id) || undefined}><h4>{e.name}</h4><p>{e.text}</p></div> : <div key={i} />))}
        {verdict ? <p>{verdict.why}</p> : null}
      </div>
    </section>
  );
}
