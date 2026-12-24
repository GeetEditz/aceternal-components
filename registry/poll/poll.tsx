"use client";

/*
  Poll: the answers are the chart. Your choice floods with colour from the point where you pressed it, then drains to
  its share, while the others fill up to theirs. Change your mind and the bars move over. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type PollOption = { id: string; label: string; /** Votes of everybody else. */ votes: number };

export type PollProps = {
  question: ReactNode;
  options: PollOption[];
  /** The answer that was given before. */
  defaultChoice?: string;
  onVote?: (id: string | null) => void;
  /** Shown next to the number of votes. */
  note?: string;
  color?: string;
  colorInk?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.3,1,.3,1)";
const CSS = `
.pll{width:100%;box-sizing:border-box;padding:clamp(20px,5vw,30px);border-radius:28px;font-size:17px;line-height:1.35}
.pll h3{margin:0 0 20px;font-size:clamp(23px,5.5vw,28px);line-height:1.18;font-weight:600;letter-spacing:-.03em;text-wrap:balance}
.pll-list{display:grid;gap:8px;margin:0;padding:0;list-style:none}
.pll-opt{position:relative;display:block;width:100%;height:60px;padding:0;border:0;border-radius:18px;overflow:hidden;container-type:inline-size;color:inherit;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:scale .2s}
.pll-opt:active{scale:.985}
.pll-opt:focus-visible{outline:2.5px solid var(--pll-ring);outline-offset:2px}
.pll-line{position:absolute;inset:0 auto 0 0;width:100cqw;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:0 18px}
.pll-line>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
.pll-line b{flex:none;font-weight:600;font-variant-numeric:tabular-nums;transition:opacity .25s,transform .35s ${EASE}}
.pll-line svg{flex:none;margin-right:-2px}
.pll-line path{stroke-dasharray:1;animation:pll-tick .3s .3s ease-out backwards}
@keyframes pll-tick{from{stroke-dashoffset:1}}
.pll-fill{position:absolute;left:0;top:0;bottom:0;overflow:hidden;transition:width .7s ${EASE},background-color .3s}
.pll-foot{display:flex;flex-wrap:wrap;gap:0 8px;margin:18px 2px 0;font-size:15px}
@media(prefers-reduced-motion:reduce){.pll *{animation:none!important;transition:none!important}}
`;

/* Whole numbers that add up to exactly 100. */
const shares = (n: number[]) => {
  const all = n.reduce((a, b) => a + b, 0);
  if (!all) return n.map(() => 0);
  const raw = n.map((v) => (v / all) * 100);
  const out = raw.map(Math.floor);
  const order = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]);
  for (let i = 0, rest = 100 - out.reduce((a, b) => a + b, 0); i < rest; i++) out[order[i]![1]]!++;
  return out;
};

export function Poll({ question, options, defaultChoice, onVote, note, color = "#1d3bff", colorInk = "#ffffff", ink = "#111113", paper = "#ffffff", className, style }: PollProps) {
  const [choice, setChoice] = useState<string | null>(defaultChoice ?? null);
  const fills = useRef(new Map<string, HTMLElement>());
  const votes = options.map((o) => o.votes + (o.id === choice ? 1 : 0));
  const part = shares(votes);
  const open = choice !== null;
  const total = votes.reduce((a, b) => a + b, 0);

  const press = (e: React.MouseEvent, o: PollOption) => {
    const next = o.id === choice ? null : o.id;
    setChoice(next);
    onVote?.(next);
    const f = fills.current.get(o.id);
    if (!next || !f || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = e.detail ? [e.clientX - r.left, e.clientY - r.top] : [30, r.height / 2];
    const to = shares(options.map((q) => q.votes + (q.id === next ? 1 : 0)))[options.indexOf(o)]!;
    f.animate(
      [
        { width: "100%", clipPath: `circle(0px at ${x}px ${y}px)`, easing: "cubic-bezier(.4,0,.6,1)" },
        { width: "100%", clipPath: `circle(${r.width}px at ${x}px ${y}px)`, offset: 0.36, easing: "cubic-bezier(.5,0,.1,1)" },
        { width: `${to}%`, clipPath: `circle(${r.width}px at ${x}px ${y}px)` },
      ],
      { duration: 1050 },
    );
  };

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const line = (o: PollOption, i: number, mine: boolean) => (
    <span className="pll-line">
      <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{o.label}</span>
        {mine ? <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path pathLength={1} d="M3.5 9.5l3.7 3.7 7.3-8.2" /></svg> : null}
      </span>
      <b style={{ opacity: open ? 1 : 0, transform: open ? "none" : "translateX(12px)" }}><Count value={open ? part[i]! : 0} />%</b>
    </span>
  );
  return (
    <section className={`pll ${className ?? ""}`} style={{ background: paper, color: ink, "--pll-ring": color, ...style } as CSSProperties}>
      <h3>{question}</h3>
      <ul className="pll-list">
        {options.map((o, i) => {
          const mine = choice === o.id;
          return (
            <li key={o.id}>
              <button type="button" className="pll-opt" aria-pressed={mine} aria-label={open ? `${o.label}, ${part[i]} percent` : o.label} onClick={(e) => press(e, o)} style={{ background: soft(6) }}>
                <span aria-hidden>{line(o, i, mine)}</span>
                {/* The same words again in the other colour, seen only where the bar is. */}
                <span aria-hidden className="pll-fill" ref={(n) => void (n ? fills.current.set(o.id, n) : fills.current.delete(o.id))} style={{ width: `${open ? part[i] : 0}%`, transitionDelay: open && !mine ? `${120 + i * 45}ms` : "0ms", background: mine ? color : soft(15), color: mine ? colorInk : ink }}>{line(o, i, mine)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="pll-foot" style={{ color: soft(68) }}>
        <span role="status">{total.toLocaleString("en")} {total === 1 ? "vote" : "votes"}</span>
        {note ? <span>· {note}</span> : null}
      </p>
      <style href="aceternal-poll" precedence="default">{CSS}</style>
    </section>
  );
}

function Count({ value }: { value: number }) {
  const out = useRef<HTMLSpanElement>(null);
  const now = useRef(value);
  useEffect(() => {
    const from = now.current;
    const t0 = performance.now();
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 800;
    let raf = 0;
    const run = (t: number) => {
      const p = time ? Math.min(1, Math.max(0, (t - t0) / time)) : 1;
      now.current = from + (value - from) * (1 - (1 - p) ** 3);
      if (out.current) out.current.textContent = String(Math.round(now.current));
      if (p < 1) raf = requestAnimationFrame(run);
    };
    run(t0);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span ref={out} />;
}
