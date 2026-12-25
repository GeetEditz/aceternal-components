"use client";

/**
 * Departures: a station board whose letters turn over until they are right.
 *
 * The idea comes from the split-flap boards in old stations and airports, made by Solari. This is an independent version of it.
 */

import { Fragment, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type BoardColumn = { label: string; /** Number of letters. */ size: number; /** Colour of its letters. */ color?: string; /** Left out where there is little room. */ minor?: boolean };

export type DeparturesProps = {
  columns: BoardColumn[];
  /** One list of words for every row, in the order of the columns. Change it and only what differs turns. */
  rows: string[][];
  label?: string;
  /** Seconds for one letter to turn. */
  turn?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.fbd{box-sizing:border-box;width:100%;color:var(--fbd-i);background:var(--fbd-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.fbd *{box-sizing:border-box}
.fbd p,.fbd ul,.fbd ol{margin:0;padding:0;list-style:none}
:where(.fbd) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.fbd :focus-visible{outline:3px solid var(--fbd-i);outline-offset:2px}
.fbd-in{position:relative}.fbd-in>div{width:max-content;margin:0 auto}
.fbd-row{display:flex;padding:3px 0}.fbd-head{padding:0 0 8px;font-size:15px;font-weight:600}
.fbd-word{display:flex;gap:2px;margin-right:var(--g)}.fbd-word:last-child{margin-right:0}
.fbd-f{position:relative;width:var(--w);height:calc(var(--w)*1.56);font-size:calc(var(--w)*1.03);line-height:calc(var(--w)*1.56);font-weight:600;letter-spacing:0;text-align:center;perspective:260px;color:var(--c)}
.fbd-f i{position:absolute;left:0;right:0;height:50%;overflow:hidden;font-style:normal;background:var(--fbd-a);backface-visibility:hidden}
.fbd-f i b{position:absolute;left:0;right:0;font-weight:inherit}
.fbd-t{top:0;border-radius:4px 4px 0 0;transform-origin:50% 100%}.fbd-t b{top:0}
.fbd-b{bottom:0;border-radius:0 0 4px 4px;transform-origin:50% 0}.fbd-b b{bottom:0}
.fbd-f i.fbd-b{background:color-mix(in srgb,var(--fbd-a) 91%,#fff)}
.fbd-t[data-go]{animation:fbd-down calc(var(--s)*.5) ease-in both}.fbd-b[data-go]{animation:fbd-up calc(var(--s)*.5) calc(var(--s)*.5) ease-out both}
.fbd-f::after{content:"";position:absolute;left:0;right:0;top:calc(50% - .75px);height:1.5px;background:var(--fbd-p)}
@keyframes fbd-down{to{transform:rotateX(-90deg)}}@keyframes fbd-up{from{transform:rotateX(90deg)}to{transform:none}}
.fbd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.fbd,.fbd *{transition:none!important;animation:none!important}}
`;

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

const REEL = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/";
function Flap({ to, wait, turn, on }: { to: string; wait: number; turn: number; on: boolean }) {
  const [s, set] = useState({ was: " ", is: " ", n: 0 });
  const now = useRef(" ");
  useEffect(() => {
    if (!on || now.current === to) return;
    const put = (c: string) => {
      const was = now.current;
      now.current = c;
      set((q) => ({ was, is: c, n: q.n + 1 }));
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = Math.max(0, REEL.indexOf(to));
    const start = Math.max(0, REEL.indexOf(now.current));
    // The reel only turns one way, but never more than a few letters.
    const far = calm ? 1 : Math.min((end - start + REEL.length) % REEL.length || 1, 5 + (wait % 4));
    let left = far;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      left--;
      put(left ? REEL[(end - left + REEL.length) % REEL.length]! : to);
      if (left) t = setTimeout(tick, turn * 1000);
    };
    t = setTimeout(tick, calm ? 0 : wait * 26);
    return () => clearTimeout(t);
  }, [to, on, wait, turn]);
  return (
    <span className="fbd-f">
      <i className="fbd-t"><b>{s.is}</b></i><i className="fbd-b"><b>{s.was}</b></i>
      {s.n ? <Fragment key={s.n}><i className="fbd-t" data-go=""><b>{s.was}</b></i><i className="fbd-b" data-go=""><b>{s.is}</b></i></Fragment> : null}
    </span>
  );
}

export function Departures({ columns, rows, label = "Departures", turn = 0.075, ink = "#111113", paper = "#ffffff", accent = "#17171a", className, style }: DeparturesProps) {
  const root = useRef<HTMLDivElement>(null);
  const w = useWidth(root);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => e!.isIntersecting && setOn(true), { threshold: 0.2 });
    eye.observe(root.current!);
    return () => eye.disconnect();
  }, []);
  const seen = columns.map((c, i) => ({ ...c, i })).filter((c) => w >= 620 || !c.minor);
  const count = seen.reduce((n, c) => n + c.size, 0);
  const gap = w >= 620 ? 18 : 10;
  const cell = Math.min(34, (w - gap * (seen.length - 1) - 2 * (count - seen.length)) / count);
  return (
    <div className={`fbd${className ? ` ${className}` : ""}`} style={{ "--fbd-i": ink, "--fbd-p": paper, "--fbd-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-departures" precedence="default">{CSS}</style>
      <div ref={root} className="fbd-in" style={{ "--w": `${cell.toFixed(2)}px`, "--g": `${gap}px`, "--s": `${turn}s`, "--c": "#fff" } as CSSProperties}>
        <table className="fbd-sr"><caption>{label}</caption><thead><tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{columns.map((c, j) => <td key={c.label}>{r[j]}</td>)}</tr>)}</tbody></table>
        <div className="fbd-row fbd-head" aria-hidden>{seen.map((c) => <span key={c.label} className="fbd-word"><span style={{ width: c.size * cell + 2 * (c.size - 1) }}>{c.label}</span></span>)}</div>
        {rows.map((r, y) => (
          <div key={y} className="fbd-row" aria-hidden>
            {seen.map((c, x) => <span key={c.label} className="fbd-word" style={c.color ? ({ "--c": c.color } as CSSProperties) : undefined}>{Array.from({ length: c.size }, (_, k) => <Flap key={k} to={((r[c.i] ?? "")[k] ?? " ").toUpperCase()} wait={y * 5 + x * 4 + k} turn={turn} on={on} />)}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}
