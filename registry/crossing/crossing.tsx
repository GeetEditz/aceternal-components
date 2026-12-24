"use client";

/*
  Crossing: a story told by a crossword. Every word crosses the one before it at a letter they share, and scrolling
  travels along them, turning at every crossing. At the end you see the whole puzzle. The puzzle is made from your
  own words. Self-contained: React only.
*/

import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";

export type CrossingWord = { word: string; color: string; /** Colour of the letters on it. */ ink?: string; content?: ReactNode };

export type CrossingProps = {
  words: CrossingWord[];
  /** Ends with a view of the whole puzzle. */
  overview?: boolean;
  /** Shown under the whole puzzle. */
  end?: ReactNode;
  /** Scrolling for each word, in screen heights. */
  length?: number;
  ink?: string;
  paper?: string;
  /** Colour of cells that have been passed. */
  rest?: string;
  className?: string;
  style?: CSSProperties;
};

type Spot = { x: number; y: number; down: boolean; from: number };
type Cell = { x: number; y: number; char: string; owners: { word: number; far: number }[] };

const S = 200; // size of a cell before the camera, large so that it is only ever made smaller
const CSS = `
.crs{position:relative}
.crs-stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
.crs-world{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.crs-cell{position:absolute;width:${S - 10}px;height:${S - 10}px;border-radius:18px;will-change:scale;display:grid;place-items:center;font-size:148px;line-height:1;font-weight:700;letter-spacing:0;transition:background-color .45s ease-out,color .45s ease-out}
.crs-say{position:absolute;left:0;top:0;box-sizing:border-box;font-size:clamp(17px,1.5vw,21px);line-height:1.42;will-change:transform,opacity}
.crs-say>:first-child{margin-top:0}
.crs-say>:last-child{margin-bottom:0}
@media(prefers-reduced-motion:reduce){.crs *{transition:none!important}}
`;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const TRAVEL = 0.7; // the part of every stretch in which the camera moves
const DRIFT = 0.035; // how much it comes closer while you read

/* Lays the words out: across, down, across, down, each through a letter of the one before. */
const lay = (words: string[]): Spot[] => {
  const spots: Spot[] = [];
  const grid = new Map<string, string>();
  let best: Spot[] = [];
  const key = (x: number, y: number) => `${x},${y}`;
  const fits = (w: string, s: Spot, prev: Spot | undefined) => {
    for (let i = -1; i <= w.length; i++) {
      const [x, y] = s.down ? [s.x, s.y + i] : [s.x + i, s.y];
      const there = grid.get(key(x, y));
      if (i < 0 || i === w.length) {
        if (there) return false;
        continue;
      }
      if (there) {
        // Only the crossing itself may be shared.
        if (there !== w[i] || i !== s.from || !prev) return false;
        continue;
      }
      // Nothing right beside it, or it would read as a word.
      const [a, b] = s.down ? [key(x - 1, y), key(x + 1, y)] : [key(x, y - 1), key(x, y + 1)];
      if (grid.has(a) || grid.has(b)) return false;
    }
    return true;
  };
  let tries = 0;
  const step = (n: number): boolean => {
    if (spots.length > best.length) best = spots.slice();
    if (n === words.length) return true;
    if (++tries > 6000) return false;
    const w = words[n]!;
    const prev = spots[n - 1];
    const options: Spot[] = [];
    if (!prev) options.push({ x: 0, y: 0, down: false, from: 0 });
    else {
      const p = words[n - 1]!;
      for (let i = p.length - 1; i >= 0; i--) {
        if (i === prev.from && n > 1) continue;
        for (let j = 0; j < w.length; j++) {
          if (p[i] !== w[j]) continue;
          const [x, y] = prev.down ? [prev.x, prev.y + i] : [prev.x + i, prev.y];
          options.push(prev.down ? { x: x - j, y, down: false, from: j } : { x, y: y - j, down: true, from: j });
        }
      }
      // Late in the last word and early in this one, so the way goes on.
      options.sort((a, b) => a.from - b.from);
    }
    for (const o of options) {
      if (!fits(w, o, prev)) continue;
      const mine: string[] = [];
      [...w].forEach((c, i) => {
        const q = o.down ? key(o.x, o.y + i) : key(o.x + i, o.y);
        if (!grid.has(q)) {
          grid.set(q, c);
          mine.push(q);
        }
      });
      spots.push(o);
      if (step(n + 1)) return true;
      spots.pop();
      mine.forEach((q) => grid.delete(q));
    }
    return false;
  };
  step(0);
  // Words without a letter in common go on one cell after the end of the last one.
  for (let n = best.length; n < words.length; n++) {
    const p = best[n - 1]!;
    const l = words[n - 1]!.length;
    best.push(p.down ? { x: p.x + 2, y: p.y + l - 1, down: false, from: 0 } : { x: p.x + l - 1, y: p.y + 2, down: true, from: 0 });
  }
  return best;
};

export function Crossing({ words, overview = true, end, length = 1.5, ink = "#111113", paper = "#ffffff", rest = "#ececef", className, style }: CrossingProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const text = words.map((w) => w.word.toUpperCase().replace(/\s+/g, "")).join(" ");
  const { spots, cells } = useMemo(() => {
    const list = text.split(" ");
    const at = lay(list);
    const all = new Map<string, Cell>();
    list.forEach((w, n) =>
      [...w].forEach((char, i) => {
        const s = at[n]!;
        const [x, y] = s.down ? [s.x, s.y + i] : [s.x + i, s.y];
        const c = all.get(`${x},${y}`) ?? { x, y, char, owners: [] };
        c.owners.push({ word: n, far: n ? Math.abs(i - s.from) : i });
        all.set(`${x},${y}`, c);
      }),
    );
    return { spots: at, cells: [...all.values()] };
  }, [text]);
  const look = words.map((w) => `${w.color}|${w.ink ?? ""}`).join();

  useEffect(() => {
    const [r, st, wo] = [root.current, stage.current, world.current];
    if (!r || !st || !wo) return;
    const list = text.split(" ");
    const nodes = [...wo.children] as HTMLElement[];
    const says = [...st.querySelectorAll<HTMLElement>(".crs-say")];
    const paints = look.split(",").map((p) => p.split("|"));
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const views = list.length + (overview ? 1 : 0);
    let raf = 0;
    let p = -1;
    let speed = 0;
    let last = 0;
    // Only what has changed is written to the page.
    const wrote = new WeakMap<HTMLElement, Record<string, string>>();
    const set = (el: HTMLElement, name: string, value: string) => {
      const w = wrote.get(el) ?? {};
      if (w[name] === value) return;
      w[name] = value;
      wrote.set(el, w);
      el.style.setProperty(name, value);
    };
    let on = false;
    const camera = (v: number, W: number, H: number) => {
      if (v >= list.length) {
        const xs = cells.map((c) => c.x);
        const ys = cells.map((c) => c.y);
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs) + 1, Math.min(...ys), Math.max(...ys) + 1];
        const low = end ? 0.68 : 0.84;
        const k = Math.min((W * 0.88) / ((x1 - x0) * S), (H * low) / ((y1 - y0) * S), 0.7);
        return { x: ((x0 + x1) / 2) * S, y: ((y0 + y1) / 2) * S, k, sx: W / 2, sy: H * (end ? 0.42 : 0.5) };
      }
      const s = spots[v]!;
      const n = list[v]!.length;
      const narrow = W < 700;
      if (s.down) return { x: (s.x + 0.5) * S, y: (s.y + n / 2) * S, k: Math.min((H * 0.8) / (n * S), (W * (narrow ? 0.25 : 0.22)) / S, 0.95), sx: W * (narrow ? 0.2 : 0.3), sy: H / 2 };
      return { x: (s.x + n / 2) * S, y: (s.y + 0.5) * S, k: Math.min((W * 0.88) / (n * S), (H * 0.34) / S, 1.05), sx: W / 2, sy: H * 0.36 };
    };
    const draw = () => {
      const [W, H] = [st.clientWidth, st.clientHeight];
      const v = Math.min(views - 1, Math.floor(p));
      const part = p - v;
      // The first part of every stretch is the way there, the rest is for reading.
      const go = v ? clamp(part / TRAVEL) : 1;
      const t = smooth(go);
      // It never quite stands still: while you read it comes a little closer.
      const near = 1 + DRIFT * smooth(v ? clamp((part - TRAVEL) / (1 - TRAVEL)) : part);
      const [a, b] = [camera(Math.max(0, v - 1), W, H), camera(v, W, H)];
      a.k *= v ? 1 + DRIFT : 1;
      b.k *= near;
      const mix = (x: number, y: number) => x + (y - x) * t;
      // It draws back a little on the way, to show where it is going.
      const k = Math.exp(mix(Math.log(a.k), Math.log(b.k))) * (1 - (v < list.length ? 0.12 : 0) * Math.sin(Math.PI * t) ** 2);
      const [cx, cy, sx, sy] = [mix(a.x, b.x), mix(a.y, b.y), mix(a.sx, b.sx), mix(a.sy, b.sy)];
      wo.style.transform = `translate(${sx - cx * k}px, ${sy - cy * k}px) scale(${k})`;
      cells.forEach((c, i) => {
        const el = nodes[i]!;
        const first = c.owners[0]!;
        // Letters come out of the crossing one after another.
        const come = (o: { word: number; far: number }) => (o.word < v ? 1 : o.word > v ? 0 : v ? smooth(clamp((go - 0.1 - (o.far / list[v]!.length) * 0.5) / 0.36)) : clamp(part * 14 + 1 - o.far * 0.001));
        const up = come(first);
        set(el, "scale", String(up === 1 ? 1 : Math.round(up * (1 + 0.35 * Math.sin(Math.PI * up) * (1 - up)) * 1e4) / 1e4));
        set(el, "visibility", up ? "visible" : "hidden");
        const now = v >= list.length ? c.owners[c.owners.length - 1]!.word : (c.owners.find((o) => o.word === v && come(o) > 0)?.word ?? (up === 0 ? first.word : undefined) ?? (go < 0.3 ? c.owners.find((o) => o.word === v - 1)?.word : undefined) ?? -1);
        const paint = paints[now];
        set(el, "background-color", paint ? paint[0]! : rest);
        set(el, "color", paint ? paint[1] || ink : ink);
      });
      says.forEach((el, i) => {
        const last = i === list.length;
        const mine = i === v || (last && v === views - 1 && overview);
        const see = mine ? (i ? smooth(clamp((go - 0.72) / 0.28)) : 1) * (i === views - 1 ? 1 : smooth(clamp((1 - part) / 0.14))) : 0;
        set(el, "opacity", see.toFixed(3));
        set(el, "visibility", see > 0.004 ? "visible" : "hidden");
        if (!mine) return;
        const c = camera(i, W, H);
        c.k *= near;
        const s = spots[i];
        // It comes from below and leaves upwards.
        const lift = (1 - see) * (go < 1 ? 26 : -18);
        if (last || !s) {
          set(el, "width", `${Math.min(560, W * 0.88)}px`);
          set(el, "transform", `translate(${W / 2}px, ${H * 0.79 + lift}px) translateX(-50%)`);
        } else if (s.down) {
          const x = c.sx + (S * c.k) / 2 + Math.max(20, W * 0.045);
          // Beside the longer part of the word, clear of the word that crosses it.
          const n = list[i]!.length;
          const mid = i ? (s.from < n / 2 ? (s.from + 1) / 2 : (s.from - n) / 2) : 0;
          set(el, "width", `${Math.min(460, W - x - 18)}px`);
          set(el, "transform", `translate(${x}px, ${H / 2 + mid * S * c.k + lift}px) translateY(-50%)`);
        } else {
          const cell = S * c.k;
          const left = c.sx - (list[i]!.length * cell) / 2;
          const before = spots[i - 1];
          // Letters of the word before may hang below this one: go beside them, or below them on a small screen.
          const deep = before ? before.y + list[i - 1]!.length - 1 - s.y : 0;
          const beside = left + (s.from + 1) * cell + 22;
          let [x, y, room] = [left, 0, W - left - 18];
          if (deep > 0) {
            if (W - beside - 18 >= 340) [x, room] = [beside, W - beside - 18];
            else if (s.from * cell - 22 >= 340) room = s.from * cell - 22;
            else y = deep * cell;
          }
          set(el, "width", `${Math.min(520, room)}px`);
          set(el, "transform", `translate(${x}px, ${c.sy + cell / 2 + y + Math.max(22, H * 0.04) + lift}px)`);
        }
      });
    };
    const run = (t: number) => {
      const room = r.offsetHeight - st.clientHeight;
      let goal = clamp(-r.getBoundingClientRect().top / Math.max(1, room)) * views;
      goal = Math.min(goal, views - 0.0001);
      // Without motion: from word to word, nothing in between.
      if (still.matches) goal = Math.floor(goal) + 0.75;
      // A soft spring that never overshoots: single steps of a wheel become one movement.
      const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000));
      last = t;
      const was = p;
      if (p < 0 || still.matches) [p, speed] = [goal, 0];
      else {
        const off = p - goal;
        const f = 9.5;
        const e = Math.exp(-f * dt);
        const q = (speed + f * off) * dt;
        p = goal + (off + q) * e;
        speed = (speed - f * q) * e;
        if (Math.abs(p - goal) < 0.00005 && Math.abs(speed) < 0.0005) [p, speed] = [goal, 0];
      }
      if (p !== was) draw();
      raf = on ? requestAnimationFrame(run) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      on = !!e?.isIntersecting;
      if (on && !raf) raf = requestAnimationFrame(run);
    });
    io.observe(r);
    const ro = new ResizeObserver(() => p >= 0 && draw());
    ro.observe(st);
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, look, spots, cells, overview, end, ink, rest]);

  const views = words.length + (overview ? 1 : 0);
  return (
    <section ref={root} className={`crs ${className ?? ""}`} style={{ background: paper, color: ink, height: `calc(${views * length * 100}vh + 100vh)`, ...style }}>
      <div ref={stage} className="crs-stage">
        <div ref={world} className="crs-world" aria-hidden>
          {cells.map((c) => <div key={`${c.x},${c.y}`} className="crs-cell" style={{ left: c.x * S + 5, top: c.y * S + 5, visibility: "hidden" }}>{c.char}</div>)}
        </div>
        {words.map((w) => (
          <div key={w.word} className="crs-say" style={{ visibility: "hidden" }}>
            <h2 style={{ position: "absolute", width: 1, height: 1, margin: 0, overflow: "hidden", clipPath: "inset(50%)" }}>{w.word}</h2>
            {w.content}
          </div>
        ))}
        {overview ? <div className="crs-say" style={{ visibility: "hidden", textAlign: "center" }}>{end}</div> : null}
      </div>
      <style href="aceternal-crossing" precedence="default">{CSS}</style>
    </section>
  );
}
