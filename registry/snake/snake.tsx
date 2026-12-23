"use client";

/*
  Snake: a fat snake slides in, eats the headline letter by letter, and keeps growing until its body
  has filled the whole screen and become the next section. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type SnakeProps = {
  /** The word that is eaten. */
  word: string;
  /** The section the snake becomes. Give it the same background as `snake`. */
  to: ReactNode;
  /** Colour of the snake. */
  snake?: string;
  /** Colour of the letters. */
  ink?: string;
  /** Background behind the word. */
  paper?: string;
  /** Colour of the tongue. */
  tongue?: string;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

type Cell = [number, number];
type Board = { cols: number; rows: number; mid: number; first: number; path: Cell[]; fill: number };
type WithInert = HTMLDivElement & { inert: boolean };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const soft = (t: number) => t * t * (3 - 2 * t);

/* The route: along the word, up the right side, then back and forth until every cell is covered. */
function plan(W: number, H: number, n: number): Board {
  const need = n + (W > H ? 2 : 0);
  let rows = 5;
  while (rows < 41 && Math.round((W * rows) / H) < need) rows += 2;
  const cols = Math.max(need, Math.round((W * rows) / H));
  const mid = (rows - 1) / 2;
  const path: Cell[] = [];
  for (let x = -3; x < cols; x++) path.push([x, mid]);
  for (let y = mid - 1; y > 0; y--) path.push([cols - 1, y]);
  const fill = path.length;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) path.push([y % 2 ? x : cols - 1 - x, y]);
  return { cols, rows, mid, first: Math.floor((cols - n) / 2), path, fill };
}

export function Snake({ word, to, snake = "#2743d6", ink = "#161411", paper = "#efe9dc", tongue = "#ff5b37", length = 3, fontFamily, className, style }: SnakeProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const toEl = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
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
    const canvas = cv.current;
    const ctx = canvas?.getContext("2d");
    if (!st || !rt || !canvas || !ctx) return;
    const letters = Array.from(word);
    let raf = 0;
    let dead = false;
    let board: Board | null = null;
    let family = "sans-serif";

    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = st.clientWidth;
      const H = st.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      family = getComputedStyle(st).fontFamily;
      board = plan(W, H, letters.length);
      draw();
    };

    const draw = () => {
      raf = 0;
      if (!board) return;
      const { cols, rows, mid, first, path, fill } = board;
      const H = st.clientHeight;
      const A = length * H;
      const s = -rt.getBoundingClientRect().top;
      const p = still ? 0 : clamp(s / A);
      const w = canvas.width;
      const h = canvas.height;
      const cw = w / cols;
      const ch = h / rows;
      const end = path.length - 1;

      // The meal takes the first part of the scroll, the growing takes the rest.
      const head = p < 0.42 ? 1 + (fill - 1) * (p / 0.42) : fill + (end - fill) * clamp((p - 0.42) / 0.46) ** 0.85;
      const meals = letters.filter((_, i) => head > first + i + 3).length;
      const tail = Math.min(Math.max(0, head - 2 - meals * 0.9), Math.max(fill, 0));
      const fat = 0.74 + 0.3 * soft(clamp((p - 0.86) / 0.07)); // at the end the coils swell until they touch

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);

      // Letters that are still there. Each one shrinks into the mouth as the head arrives.
      ctx.fillStyle = ink;
      ctx.font = `900 200px ${family}`;
      letters.forEach((l, i) => {
        const near = first + i + 3 - head;
        const k = clamp((near + 0.05) / 0.5);
        if (k <= 0) return;
        const m = ctx.measureText(l);
        const lw = Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
        const lh = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
        const sy = (ch * 0.86) / lh;
        const sx = Math.min((cw * 0.84) / lw, sy * 1.15);
        ctx.setTransform(sx * k, 0, 0, sy * k, (first + i + 0.5 - (1 - k) * 0.3) * cw, (mid + 0.5) * ch);
        ctx.fillText(l, m.actualBoundingBoxLeft - lw / 2, m.actualBoundingBoxAscent - lh / 2);
      });

      // From here on one unit is one cell.
      ctx.setTransform(cw, 0, 0, ch, cw / 2, ch / 2);
      const at = (t: number): Cell => {
        const i = Math.min(end - 1, Math.max(0, Math.floor(t)));
        const a = path[i]!;
        const b = path[i + 1]!;
        const f = clamp(t - i);
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      };
      ctx.strokeStyle = snake;
      ctx.lineWidth = fat;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(...at(tail));
      for (let i = Math.floor(tail) + 1; i < head; i++) ctx.lineTo(...path[i]!);
      const [hx, hy] = at(head);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Every letter it has eaten is a lump on its way down the body.
      ctx.fillStyle = snake;
      letters.forEach((_, i) => {
        const eaten = first + i + 3;
        if (head < eaten + 0.2) return;
        const t = eaten + (head - eaten) * 0.12;
        if (t < tail + 0.2 || head > fill + 6) return;
        const [x, y] = at(t);
        ctx.beginPath();
        ctx.arc(x, y, 0.47, 0, Math.PI * 2);
        ctx.fill();
      });

      if (p < 0.93) {
        const [bx, by] = at(head - 0.35);
        const turn = Math.atan2(hy - by, hx - bx);
        const next = letters.findIndex((_, i) => first + i + 3 > head);
        const gape = next >= 0 ? clamp(1 - Math.abs(first + next + 3 - head - 0.55) / 0.5) : 0;
        ctx.translate(hx, hy);
        ctx.rotate(turn);
        // The tongue flicks out between meals.
        const lick = Math.max(0, Math.sin(head * 5.2)) * (1 - gape) * clamp((0.9 - p) / 0.04);
        if (lick > 0.02) {
          ctx.strokeStyle = tongue;
          ctx.lineWidth = 0.05;
          ctx.beginPath();
          ctx.moveTo(0.3, 0);
          ctx.lineTo(0.37 + 0.24 * lick, 0);
          ctx.lineTo(0.37 + 0.36 * lick, -0.08);
          ctx.moveTo(0.37 + 0.24 * lick, 0);
          ctx.lineTo(0.37 + 0.36 * lick, 0.08);
          ctx.stroke();
        }
        // An open mouth, just before each letter.
        if (gape > 0.02) {
          ctx.fillStyle = paper;
          ctx.beginPath();
          ctx.moveTo(0.02, 0);
          ctx.lineTo(0.6, -0.42 * gape);
          ctx.lineTo(0.6, 0.42 * gape);
          ctx.fill();
        }
        const shut = 1 - soft(clamp((p - 0.88) / 0.04));
        for (const side of [-1, 1]) {
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.ellipse(-0.06, side * 0.21, 0.105, 0.105 * shut, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#111";
          ctx.beginPath();
          ctx.ellipse(-0.02, side * 0.21, 0.05, 0.05 * shut, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (still) return;
      canvas.style.opacity = String(1 - clamp((p - 0.94) / 0.06));
      canvas.style.visibility = p >= 1 ? "hidden" : "visible";
      if (toEl.current) (toEl.current as WithInert).inert = p < 0.95;
      if (scroller.current && !still) scroller.current.style.transform = `translate3d(0, ${-clamp(s - A, 0, Math.max(0, scroller.current.offsetHeight - H))}px, 0)`;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    build();
    void document.fonts?.ready.then(() => !dead && build());
    const ro = new ResizeObserver(build);
    ro.observe(st);
    addEventListener("scroll", kick, { passive: true });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", kick);
    };
  }, [still, word, snake, ink, paper, tongue, length, toHeight]);

  const cover = (
    <>
      <h2 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", margin: 0 }}>{word}</h2>
      <canvas ref={cv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none", transition: "none" }} />
    </>
  );

  if (still)
    return (
      <div ref={root} className={className} style={style}>
        <div ref={stage} style={{ position: "relative", height: "100vh", overflow: "hidden", fontFamily, background: paper }}>
          {cover}
        </div>
        <div>{to}</div>
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `calc(${length * 100}vh + max(${toHeight}px, 100vh))`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", fontFamily, background: paper, transition: "none" }}>
        <div ref={toEl} style={{ position: "absolute", inset: 0, overflow: "hidden", transition: "none" }}>
          <div ref={scroller} style={{ transition: "none" }}>
            {to}
          </div>
        </div>
        {cover}
      </div>
    </div>
  );
}
