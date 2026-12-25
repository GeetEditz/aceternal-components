"use client";

/**
 * Branches: a run with points you can go back to. Go back to one and a new try branches off there, while the old one stays.
 *
 * The idea comes from Rewind Branches by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type BranchesProps = {
  /** Names of the steps, for the first try. */
  steps: string[];
  /** Called when somebody goes back to a step. Give the steps of the new try. */
  retry?: (step: number, attempt: number) => string[];
  seconds?: number;
  tryText?: string;
  backText?: string;
  colors?: string[];
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.bra{box-sizing:border-box;width:100%;color:var(--bra-i);background:var(--bra-p);font-size:16px;letter-spacing:-.01em}
.bra button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.bra :focus-visible{outline:3px solid var(--bra-i);outline-offset:2px}
.bra ol{margin:0;padding:0;list-style:none;position:relative}
.bra li{height:52px;display:flex;align-items:center;font-weight:600;transition:opacity .35s;animation:bra-in .45s cubic-bezier(.3,1.2,.4,1) both}
@keyframes bra-in{from{opacity:0;transform:translateY(-14px)}}
.bra li[data-old]{opacity:.45}.bra li small{white-space:nowrap;font-size:15px;font-weight:500;margin-left:10px}
.bra li button{margin-left:auto;flex:none;white-space:nowrap;border:0;height:44px;padding:0 15px;border-radius:22px;background:color-mix(in srgb,var(--bra-i) 7%,transparent);font-size:15px;font-weight:600;cursor:pointer;transition:background-color .2s}
.bra li button:hover{background:color-mix(in srgb,var(--bra-i) 14%,transparent)}
.bra svg{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.bra path{fill:none;stroke-width:5;stroke-linecap:round;animation:bra-l .5s ease-out both}@keyframes bra-l{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.bra circle{transition:r .3s}
@media (prefers-reduced-motion:reduce){.bra,.bra *{transition:none!important;animation:none!important}}
`;

type Row = { key: string; text: string; lane: number; from: number; step: number };
export function Branches({ steps, retry, seconds = 1, tryText = "Try", backText = "Go back", colors = ["#1f3bff", "#ff5a2e", "#0b8a5a", "#8a3ffc"], label = "Tries", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: BranchesProps) {
  const root = useRef<HTMLElement>(null);
  const [rows, setRows] = useState<Row[]>([{ key: "0-0", text: steps[0]!, lane: 0, from: -1, step: 0 }]);
  const [plan, setPlan] = useState(steps.slice(1));
  const [seen, setSeen] = useState(false);
  const lane = Math.max(...rows.map((r) => r.lane));
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting));
    eye.observe(root.current!);
    return () => eye.disconnect();
  }, []);
  useEffect(() => {
    if (!plan.length || !seen) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => {
      const add = (r: Row[], text: string): Row[] => [...r, { key: `${lane}-${r.length}`, text, lane, from: r.length - 1, step: r.at(-1)!.step + 1 }];
      setRows((r) => (calm ? plan.reduce(add, r) : add(r, plan[0]!)));
      setPlan(calm ? [] : plan.slice(1));
    }, calm ? 0 : seconds * 1000);
    return () => clearTimeout(t);
  }, [plan, lane, seconds, seen]);
  const back = (i: number) => {
    const next = lane + 1;
    const more = retry?.(rows[i]!.step, next) ?? steps.slice(rows[i]!.step + 1);
    if (!more.length) return;
    setRows([...rows, { key: `${next}-${rows.length}`, text: more[0]!, lane: next, from: i, step: rows[i]!.step + 1 }]);
    setPlan(more.slice(1));
  };
  // The way from the start to the newest step.
  const live = new Set<number>();
  for (let i = rows.length - 1; i >= 0; i = rows[i]!.from) live.add(i);
  const X = (l: number) => 12 + l * 24;
  const Y = (i: number) => i * 52 + 26;
  return (
    <section ref={root} aria-label={label} className={`bra${className ? ` ${className}` : ""}`} style={{ "--bra-i": ink, "--bra-p": paper, "--bra-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-branches" precedence="default">{CSS}</style>
      <ol aria-live="polite">
        <svg width={X(lane) + 20} height={rows.length * 52} aria-hidden="true">
          {rows.map((r, i) => {
            if (r.from < 0) return null;
            const [x0, y0, x1, y1] = [X(rows[r.from]!.lane), Y(r.from), X(r.lane), Y(i)];
            const c = colors[r.lane % colors.length];
            return <path key={r.key} pathLength={1} strokeDasharray="1 1" stroke={c} opacity={live.has(i) ? 1 : 0.3} d={x0 === x1 ? `M${x0} ${y0}V${y1}` : `M${x0} ${y0}C${x0} ${y0 + 34} ${x1} ${y0 + 12} ${x1} ${y0 + 46}V${y1}`} />;
          })}
          {rows.map((r, i) => <circle key={r.key} cx={X(r.lane)} cy={Y(i)} r={i === rows.length - 1 && plan.length ? 9 : 7} fill={live.has(i) ? colors[r.lane % colors.length] : paper} stroke={live.has(i) ? paper : colors[r.lane % colors.length]} strokeWidth="3" />)}
        </svg>
        {rows.map((r, i) => (
          <li key={r.key} data-old={!live.has(i) || undefined} style={{ paddingLeft: X(lane) + 22 }}>
            <span>{r.text}</span>{i === 0 || rows[i]!.lane !== rows[i - 1]!.lane ? <small>{tryText} {r.lane + 1}</small> : null}
            {!plan.length && r.step < steps.length - 1 && live.has(i) ? <button type="button" aria-label={`${backText}: ${r.text}`} onClick={() => back(i)}>{backText}</button> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
