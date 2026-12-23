"use client";

/*
  Solve: a page transition that turns the screen into a sliding puzzle. It breaks into nine tiles, whole rows
  and columns slide across one after another, each bringing in part of the next section, and when the last row
  lands the puzzle is solved and the next section is there. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type SolveProps = {
  /** The screen you leave. */
  from: ReactNode;
  /** The section you arrive in. It can be taller than the screen. */
  to: ReactNode;
  /** Colour of the board behind the tiles. */
  board?: string;
  /** Space between the tiles, in pixels. */
  gap?: number;
  /** Corner radius of the tiles, in pixels. */
  radius?: number;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  className?: string;
  style?: CSSProperties;
};

type Move = { axis: "row" | "col"; at: number; dir: 1 | -1 };
type Tile = { to: boolean; r: number; c: number; enter: number; exit: number };
type WithInert = HTMLDivElement & { inert: boolean };

const N = 3;
/* Every cell is crossed at least once, and the last move finishes the picture. */
const MOVES: Move[] = [
  { axis: "row", at: 0, dir: 1 },
  { axis: "col", at: 2, dir: 1 },
  { axis: "row", at: 2, dir: -1 },
  { axis: "col", at: 0, dir: -1 },
  { axis: "row", at: 1, dir: 1 },
];
const hits = (m: Move, r: number, c: number) => (m.axis === "row" ? m.at === r : m.at === c);

/* A tile stays in one cell. It arrives with one move and is pushed out by the next move through that cell. */
const TILES: Tile[] = (() => {
  const out: Tile[] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const through = MOVES.map((m, i) => (hits(m, r, c) ? i : -1)).filter((i) => i >= 0);
      out.push({ to: false, r, c, enter: -1, exit: through[0] ?? -1 });
      through.forEach((m, i) => out.push({ to: true, r, c, enter: m, exit: through[i + 1] ?? -1 }));
    }
  return out;
})();

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
const soft = (t: number) => t * t * (3 - 2 * t);

export function Solve({ from, to, board = "#0e0d0c", gap = 5, radius = 10, length = 2.4, className, style }: SolveProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const boardEl = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLDivElement | null)[]>([]);
  const [toHeight, setToHeight] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setStill(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setToHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [still]);

  useEffect(() => {
    const st = stage.current;
    const rt = root.current;
    if (still || !st || !rt) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = clamp(s / A);
      const playing = p > 0.001 && p < 1;
      if (first.current) {
        first.current.style.display = p <= 0.001 ? "block" : "none";
      }
      if (last.current) {
        last.current.style.visibility = p >= 1 ? "visible" : "hidden";
        (last.current as WithInert).inert = p < 1;
      }
      if (boardEl.current) {
        boardEl.current.style.display = playing ? "block" : "none";
        // The board steps back a little while the puzzle is in play.
        const open = soft(clamp(p / 0.1)) * (1 - soft(clamp((p - 0.9) / 0.1)));
        boardEl.current.style.transform = `scale(${1 - 0.09 * open})`;
        const clip = `inset(${(gap * 0.5 * open).toFixed(2)}px round ${(radius * open).toFixed(2)}px)`;
        const e = MOVES.map((_, i) => ease(clamp(((p - 0.09) / 0.82) * MOVES.length - i)));
        TILES.forEach((t, i) => {
          const el = tiles.current[i];
          if (!el) return;
          const a = t.enter < 0 ? 1 : e[t.enter]!;
          const b = t.exit < 0 ? 0 : e[t.exit]!;
          const hidden = a <= 0 || b >= 1;
          el.style.visibility = hidden ? "hidden" : "visible";
          if (hidden) return;
          let x = 0;
          let y = 0;
          const add = (m: Move, k: number) => {
            if (m.axis === "row") x += m.dir * k * N * 100;
            else y += m.dir * k * N * 100;
          };
          if (t.enter >= 0) add(MOVES[t.enter]!, a - 1);
          if (t.exit >= 0) add(MOVES[t.exit]!, b);
          el.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0)`;
          el.style.clipPath = clip;
        });
      }
      if (scroller.current) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
    };
  }, [still, gap, radius, length, toHeight]);

  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ height: "100vh" }}>{from}</div>
        <div>{to}</div>
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", background: board, transition: "none" }}>
        <div ref={last} style={{ position: "absolute", inset: 0, overflow: "hidden", visibility: "hidden" }}>
          <div ref={scroller} style={{ transition: "none" }}>
            {to}
          </div>
        </div>
        <div ref={boardEl} aria-hidden inert style={{ position: "absolute", inset: 0, overflow: "hidden", display: "none", transition: "none" }}>
          {TILES.map((t, i) => (
            <div
              key={i}
              ref={(el) => {
                tiles.current[i] = el;
              }}
              style={{ position: "absolute", left: `${(t.c * 100) / N}%`, top: `${(t.r * 100) / N}%`, width: `${100 / N}%`, height: `${100 / N}%`, overflow: "hidden", transition: "none" }}
            >
              <div style={{ position: "absolute", left: `${-t.c * 100}%`, top: `${-t.r * 100}%`, width: `${N * 100}%`, height: `${N * 100}%`, overflow: "hidden" }}>{t.to ? to : from}</div>
            </div>
          ))}
        </div>
        <div ref={first} style={{ position: "absolute", inset: 0 }}>
          {from}
        </div>
      </div>
    </div>
  );
}
