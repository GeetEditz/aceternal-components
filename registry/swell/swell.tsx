"use client";

/*
  Swell: a pill of liquid glass that swells up into a tile. It rises as a dome, sloshes when it lands, leaves a few drops
  behind on the way down that melt back in, and reaches for the pointer when it comes close. Give it a light and it is a lamp.

  The outline is not a rounded box but a surface: the body, the drops and the pointer are melted into one shape, waves run
  around its edge, and the edge is traced again for every frame.

  The idea comes from a pill-to-tile morph by craft_120. This is an independent version, with no code of theirs.
  Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type SwellProps = {
  /** What the pill says. */
  bar?: ReactNode;
  /** What is inside the tile. Buttons and links in it can be used. */
  children?: ReactNode;
  /** Name of the button that opens and closes it. */
  label: string;
  /** Whether it is a tile. Leave it out and it remembers. */
  open?: boolean;
  /** Start as a tile. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Colour of the light it gives when it is open. Leave it out for plain glass. */
  light?: string;
  /** How bright, from 0 to 1. */
  power?: number;
  /** Colour of the glass. */
  glass?: string;
  /** Colour of the text in the tile. */
  ink?: string;
  /** Colour of the text in the pill. */
  barInk?: string;
  /** Width, in pixels. It never gets wider than the space it has. */
  size?: number;
  /** The channel it moves in. */
  track?: boolean;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.swl{--m:24px;position:relative;width:100%;aspect-ratio:340/390;font-family:inherit;isolation:isolate;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.swl-air{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:-2;opacity:0}
.swl-air stop{stop-color:var(--swl-l);transition:stop-color .5s}
.swl-t{position:absolute;inset:0;z-index:-1;border-radius:0 0 14% 14%/0 0 12.2% 12.2%;background:linear-gradient(color-mix(in srgb,var(--swl-g) 15%,transparent),color-mix(in srgb,var(--swl-g) 20%,transparent));box-shadow:0 10px 24px -8px rgb(0 0 0/.22);-webkit-mask-image:linear-gradient(transparent,#000 46%);mask-image:linear-gradient(transparent,#000 46%)}
.swl-t::after{content:"";position:absolute;inset:0;border-radius:inherit;border-bottom:1px solid color-mix(in srgb,var(--swl-g) 36%,transparent)}
.swl-b{position:absolute;inset:calc(var(--m)*-1);background:color-mix(in srgb,var(--swl-g) 20%,transparent)}
.swl-b>i{position:absolute;inset:0;pointer-events:none}
.swl-m{background:radial-gradient(70% 60% at 24% 92%,color-mix(in srgb,var(--swl-g) 74%,transparent),transparent 78%)}
.swl-on{opacity:0;overflow:hidden;background:color-mix(in srgb,var(--swl-l) 70%,#fff);transition:background .5s}
.swl-on b{position:absolute;width:78%;aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,#fff,transparent);animation:swl-a 11s ease-in-out infinite alternate}
.swl-on b+b{width:92%;background:radial-gradient(closest-side,var(--swl-l),transparent);animation:swl-b 14s ease-in-out infinite alternate;transition:background .5s}
.swl:not([data-on]) .swl-on b{animation-play-state:paused}
@keyframes swl-a{from{transform:translate(-14%,64%)}50%{transform:translate(26%,38%) scale(1.15)}to{transform:translate(48%,74%) scale(.9)}}
@keyframes swl-b{from{transform:translate(38%,8%)}50%{transform:translate(-4%,30%) scale(.9)}to{transform:translate(-22%,-2%) scale(1.1)}}
.swl-p{opacity:0;background:radial-gradient(circle at var(--x,50%) var(--y,50%),rgb(255 255 255/.98),rgb(255 255 255/.7) 34%,rgb(255 255 255/.25) 70%)}
.swl-v{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.swl-d{z-index:-1}
.swl-k{all:unset;position:absolute;left:50%;bottom:0;cursor:pointer;touch-action:manipulation}
.swl-k:focus-visible{outline:3px solid var(--swl-i);outline-offset:5px}
.swl-h{position:absolute;left:50%;top:0;height:3.5px;border-radius:2px;background:color-mix(in srgb,var(--swl-i) 34%,transparent);pointer-events:none;z-index:2}
.swl-c{position:absolute;left:50%;pointer-events:none;box-sizing:border-box;z-index:1}
.swl-c :is(a,button,input,select,label){pointer-events:auto}
.swl-c.bar{display:flex;align-items:center;justify-content:space-between;color:var(--swl-j);font-size:17px;font-weight:600;letter-spacing:-.015em;white-space:nowrap}
.swl-c.tile{color:var(--swl-i);font-size:17px}
@media(prefers-reduced-motion:reduce){.swl-on b{animation:none!important}}
`;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// All sizes on a drawing 340 wide.
const PILL = { w: 300, h: 56, up: 21 };
const TILE = { w: 322, h: 278, up: 9 };
const W = 340, H = 390, M = 24; // the drawing, and the room around it
const N = 72; // points on the edge that carry the waves

type Drop = { x: number; y: number; r: number };
/** Two shapes as one, melted together where they are closer than k. */
const melt = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

/* Traces the edge of the liquid: marching squares over a coarse grid, then a smooth line through the points. */
const G = 6, GX = Math.ceil((W + 2 * M) / G) + 1, GY = Math.ceil((H + 2 * M) / G) + 1;
const field = new Float32Array(GX * GY);
function trace(far: (x: number, y: number) => number) {
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) field[j * GX + i] = i && j && i < GX - 1 && j < GY - 1 ? far(i * G - M, j * G - M) : 9;
  const next = new Map<number, number>();
  const spot = new Map<number, [number, number]>();
  const cross = (id: number, a: number, b: number, x: number, y: number, across: boolean) => { const t = a / (a - b); spot.set(id, across ? [x + t * G, y] : [x, y + t * G]); };
  for (let j = 0; j < GY - 1; j++) for (let i = 0; i < GX - 1; i++) {
    const n = j * GX + i, a = field[n]!, b = field[n + 1]!, c = field[n + GX + 1]!, d = field[n + GX]!;
    const inA = a < 0, inB = b < 0, inC = c < 0, inD = d < 0;
    if (inA === inB && inB === inC && inC === inD) continue;
    const x = i * G - M, y = j * G - M;
    // Around the square, clockwise: where the edge leaves the liquid it goes on to where it enters again.
    const way: [number, boolean][] = [];
    if (inA !== inB) { cross(n * 2, a, b, x, y, true); way.push([n * 2, inA]); }
    if (inB !== inC) { cross((n + 1) * 2 + 1, b, c, x + G, y, false); way.push([(n + 1) * 2 + 1, inB]); }
    if (inC !== inD) { cross((n + GX) * 2, d, c, x, y + G, true); way.push([(n + GX) * 2, inC]); }
    if (inD !== inA) { cross(n * 2 + 1, a, d, x, y, false); way.push([n * 2 + 1, inD]); }
    way.forEach(([id, leaves], k) => { if (leaves) next.set(id, way[(k + 1) % way.length]![0]); });
  }
  const loops: [number, number][][] = [];
  while (next.size) {
    const loop: [number, number][] = [];
    let at = next.keys().next().value as number;
    while (next.has(at)) { loop.push(spot.get(at)!); const to = next.get(at)!; next.delete(at); at = to; }
    if (loop.length > 4) loops.push(loop);
  }
  return loops;
}
const smooth = (loops: [number, number][][], k: number, o: number) => loops.map((l) => {
  const at = (i: number) => { const a = l[i % l.length]!, b = l[(i + 1) % l.length]!; return `${(((a[0] + b[0]) / 2 + o) * k).toFixed(1)} ${(((a[1] + b[1]) / 2 + o) * k).toFixed(1)}`; };
  return `M${at(0)}${l.map((_, i) => { const p = l[(i + 1) % l.length]!; return `Q${((p[0] + o) * k).toFixed(1)} ${((p[1] + o) * k).toFixed(1)} ${at(i + 1)}`; }).join("")}Z`;
}).join("");

export function Swell({ bar, children, label, open, defaultOpen = false, onOpenChange, light, power = 1, glass = "#ffffff", ink = "#1b1e21", barInk = ink, size = 340, track = true, className, style }: SwellProps) {
  const root = useRef<HTMLDivElement>(null);
  const id = `swl${useId().replace(/[^\w-]/g, "")}`;
  const [own, setOwn] = useState(defaultOpen);
  const on = open ?? own;
  const first = useRef(on);
  const glow = useRef({ power, lamp: !!light });
  const engine = useRef<{ to: (v: boolean) => void; press: (v: boolean, x?: number, y?: number) => void; pull: (h: number | null) => void; at: () => number; wake: () => void } | null>(null);
  const hand = useRef<{ y: number; from: number; moved: boolean; v: number; last: number; at: number } | null>(null);
  const skip = useRef(false);

  const set = (v: boolean) => { if (open === undefined) setOwn(v); onOpenChange?.(v); };

  useEffect(() => { glow.current = { power, lamp: !!light }; engine.current?.wake(); }, [power, light]);

  useEffect(() => {
    const el = root.current!;
    const $ = (s: string) => el.querySelector<HTMLElement>(s)!;
    const body = $(".swl-b"), key = $(".swl-k"), lit = $(".swl-on"), hot = $(".swl-p"), notch = $(".swl-h"), pill = $(".swl-c.bar"), tile = $(".swl-c.tile"), air = $(".swl-air");
    const edges = [...el.querySelectorAll<SVGPathElement>("[data-edge]")], shine = el.querySelector<SVGPathElement>("[data-shine]")!, spill = el.querySelector<SVGElement>("[data-spill]")!, hole = el.querySelector<SVGPathElement>("[data-hole]")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p = { x: first.current ? 1 : 0, v: 0, to: first.current ? 1 : 0 };
    const q = { x: 0, v: 0, to: 0 }; // pressed
    const g = { x: p.x * glow.current.power, v: 0 }; // light, a little behind the glass
    const pull = { x: 0, v: 0, to: 0, at: { x: 0, y: 0 } }; // towards the pointer
    const wave = new Float32Array(N), speed = new Float32Array(N);
    let drops: (Drop & { v: number; wait: number; in: number })[] = [];
    let held = false, raf = 0, last = 0, u = 1, was = 0;

    /** Where the body is now, on the drawing. */
    const shape = () => {
      const t = p.x, e = clamp(t);
      // The same amount of glass: narrower while it goes up, wider while it comes down.
      const w = clamp(mix(PILL.w, TILE.w, t) - clamp(p.v, -6, 6) * 6.5 + q.x * mix(14, 4, e), 236, 338);
      const h = Math.max(42, mix(PILL.h, TILE.h, t) - Math.abs(q.x) * mix(1, 4, e));
      const low = H - mix(PILL.up, TILE.up, clamp(t, 0, 1.05)) + q.x * 1.5;
      return { w, h, low, top: low - h, r: Math.min(h / 2, mix(28, 60, clamp((h - 56) / 130))) };
    };
    /** How far a point is from the edge of the body, below zero inside. */
    const box = (b: ReturnType<typeof shape>, x: number, y: number) => {
      const dx = Math.abs(x - W / 2) - b.w / 2 + b.r, dy = Math.abs(y - b.top - b.h / 2) - b.h / 2 + b.r;
      return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - b.r;
    };
    const turn = (b: ReturnType<typeof shape>, x: number, y: number) => ((Math.atan2((y - b.top - b.h / 2) / b.h, (x - W / 2) / b.w) / (Math.PI * 2) + 1) % 1) * N;
    const kick = (b: ReturnType<typeof shape>, x: number, y: number, force: number, wide = 4) => { const c = turn(b, x, y); for (let i = 0; i < N; i++) { const d = Math.min(Math.abs(i - c), N - Math.abs(i - c)); speed[i]! += force * Math.exp(-(d * d) / (wide * wide)); } };

    const draw = () => {
      const t = p.x, e = clamp(t), b = shape();
      const lead = clamp(p.v * 7, 0, 34); // the middle goes first
      const far = (x: number, y: number) => {
        let d = box(b, x, y);
        if (d > 60) { for (const o of drops) d = Math.min(d, Math.hypot(x - o.x, y - o.y) - o.r); return d; }
        const c = turn(b, x, y), i = Math.floor(c), f = c - i;
        d -= wave[i % N]! * (1 - f) + wave[(i + 1) % N]! * f;
        if (lead > 1) d = melt(d, (Math.hypot((x - W / 2) / (b.w * 0.42), (y - b.top - 30) / (30 + lead)) - 1) * (30 + lead) * 0.8, 46);
        for (const o of drops) d = melt(d, Math.hypot(x - o.x, y - o.y) - o.r, 17);
        if (pull.x > 0.03) d = melt(d, Math.hypot(x - pull.at.x, y - pull.at.y) - 13 * pull.x, 30 * Math.min(1, pull.x));
        return d;
      };
      const loops = trace(far);
      body.style.clipPath = `path("${smooth(loops, u, M)}")`;
      const line = smooth(loops, 1, 0);
      edges.forEach((n) => n.setAttribute("d", line));
      hole.setAttribute("d", `M-80-80H${W + 80}V${H + 80}H-80Z${line}`);
      const lx = W / 2 - b.w / 2 + 9 - wave[Math.round(N * 0.5)]! * 0.6, ty = b.top + 9 - wave[Math.round(N * 0.68)]! * 0.7, k = b.r * 0.86;
      shine.setAttribute("d", `M${lx.toFixed(1)} ${(ty + k).toFixed(1)}C${lx.toFixed(1)} ${(ty + k * 0.42).toFixed(1)} ${(lx + k * 0.42).toFixed(1)} ${ty.toFixed(1)} ${(lx + k).toFixed(1)} ${ty.toFixed(1)}M${(lx + k + 9).toFixed(1)} ${ty.toFixed(1)}h5`);
      spill.setAttribute("rx", (b.w * 0.36).toFixed(1));
      key.style.width = `${(b.w * u).toFixed(1)}px`; key.style.height = `${(b.h * u).toFixed(1)}px`; key.style.borderRadius = `${(b.r * u).toFixed(1)}px`; key.style.transform = `translate(-50%,${((b.low - H) * u).toFixed(1)}px)`;
      hot.style.opacity = clamp(q.x * 0.92 + Math.abs(p.v) * 0.04).toFixed(2);
      const lamp = glow.current.lamp ? clamp(g.x) : 0;
      lit.style.opacity = air.style.opacity = lamp.toFixed(3);
      spill.style.opacity = (lamp * 0.7).toFixed(2);
      const crest = wave[Math.round(N * 0.75)]! + lead * 0.8;
      notch.style.width = `${(mix(44, 50, e) * u).toFixed(1)}px`;
      notch.style.transform = `translate(-50%,${((b.top + 7 - crest) * u).toFixed(1)}px)`;
      const a = clamp(1 - t * 9), c = clamp((t - 0.7) * 3.6), slosh = (wave[Math.round(N * 0.62)]! - wave[Math.round(N * 0.88)]!) * 0.09;
      pill.style.opacity = (a * clamp(1.25 - Math.abs(p.v) * 0.7)).toFixed(2);
      tile.style.opacity = c.toFixed(2);
      const float = (wave[Math.round(N * 0.34)]! - wave[Math.round(N * 0.66)]!) / 2;
      pill.style.transform = `translate(-50%,${((b.low - H + float) * u).toFixed(1)}px)`;
      tile.style.transform = `translate(-50%,${((b.low - H + (1 - c) * 22 - crest * 0.35) * u).toFixed(1)}px) rotate(${slosh.toFixed(2)}deg)`;
      tile.style.filter = c > 0.02 && c < 0.98 ? `blur(${((1 - c) * 7).toFixed(1)}px)` : "none";
    };
    const step = (s: { x: number; v: number }, to: number, k: number, c: number, dt: number) => { s.v += (k * (to - s.x) - c * s.v) * dt; s.x += s.v * dt; };
    const tick = (now: number) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.034);
      last = now;
      let calm = true;
      for (let i = 0; i < 6; i++) {
        const d = dt / 6;
        if (held) { const o = p.x; p.x += (p.to - p.x) * Math.min(1, d * 34); p.v = p.v * 0.9 + ((p.x - o) / d) * 0.1; } else step(p, p.to, 210, 20.5, d);
        step(q, q.to, 520, 32, d);
        step(g, clamp(p.to) * glow.current.power, 60, 15, d);
        step(pull, pull.to, 190, 15, d);
        // What the body does the surface feels a moment later: the top is thrown on when it stops, the sides give.
        const push = clamp(p.v - was, -0.6, 0.6);
        was = p.v;
        for (let n = 0; n < N; n++) {
          const up = -Math.sin((n / N) * Math.PI * 2);
          speed[n]! -= push * (up > 0 ? up ** 3 * 74 : up * 8) - push * (1 - Math.abs(up)) ** 2 * 26;
        }
        for (let n = 0; n < N; n++) speed[n]! += (1500 * (wave[(n + N - 1) % N]! + wave[(n + 1) % N]! - 2 * wave[n]!) - (n && n < N / 2 ? 150 + 620 * Math.sin((n / N) * Math.PI * 2) : 150) * wave[n]! - 5.2 * speed[n]!) * d;
        for (let n = 0; n < N; n++) { wave[n] = clamp(wave[n]! + speed[n]! * d, -13, 15); if (Math.abs(wave[n]!) > 0.12 || Math.abs(speed[n]!) > 2.5) calm = false; }
        const b = shape();
        drops = drops.filter((o) => {
          if (o.wait > 0) { o.wait -= d; o.y = Math.max(o.y, 8); return true; }
          o.v += 1500 * d; o.y = Math.min(o.y + o.v * d, b.low - o.r - 8);
          if (o.y > b.top + o.r * 0.4 && !o.in) { o.in = 1; kick(b, o.x, b.top, -o.r * 13, 3); }
          if (o.in) { o.v *= 1 - d * 16; o.r -= d * 60; }
          return o.r > 1;
        });
      }
      draw();
      const rest = calm && !held && !drops.length && Math.abs(p.x - p.to) + Math.abs(p.v) * 0.1 < 0.001 && Math.abs(q.x - q.to) + Math.abs(q.v) * 0.1 < 0.002 && Math.abs(pull.x - pull.to) + Math.abs(pull.v) * 0.1 < 0.004 && Math.abs(g.x - clamp(p.to) * glow.current.power) + Math.abs(g.v) * 0.1 < 0.002;
      if (rest) { p.x = p.to; p.v = q.v = g.v = pull.v = was = 0; q.x = q.to; pull.x = pull.to; wave.fill(0); speed.fill(0); draw(); raf = 0; } else raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (still) { p.x = p.to; p.v = 0; q.x = q.to * 0.6; g.x = clamp(p.to) * glow.current.power; draw(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    // The surface reaches for a mouse that comes close to it.
    const near = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse" || still || held) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / u, y = (e.clientY - r.top) / u, b = shape(), d = box(b, x, y);
      const go = d > 2 && d < 40 && !e.buttons;
      if (go) {
        const cx = clamp(x, W / 2 - b.w / 2 + 20, W / 2 + b.w / 2 - 20), cy = clamp(y, b.top + 20, b.low - 20), k = Math.min(1, 15 / d);
        const ex = x + (cx - x) * 0.3, ey = y + (cy - y) * 0.3;
        pull.at = { x: clamp(mix(ex, x, k * 0.3), -M + 16, W + M - 16), y: clamp(mix(ey, y, k * 0.3), -M + 16, H + M - 16) };
      } else if (pull.to && d <= 2) kick(b, x, y, -70, 4); // it lets go with a ripple
      if (go || pull.to) { pull.to = go ? 1 : 0; wake(); }
    };
    addEventListener("pointermove", near, { passive: true });
    engine.current = {
      to(v) {
        held = false;
        if (!still && !v && p.x > 0.6) { const b = shape(); drops = [{ x: W / 2 + 34, y: b.top + 22, r: 14, v: 0, wait: 0.13, in: 0 }, { x: W / 2 + 58, y: b.top + 50, r: 9.5, v: 0, wait: 0.1, in: 0 }, { x: W / 2 - 62, y: b.top + 60, r: 11, v: 0, wait: 0.08, in: 0 }]; }
        p.to = v ? 1 : 0;
        wake();
      },
      press(v, x = 0.5, y = 0.5) { q.to = v ? 1 : 0; if (v) pull.to = 0; const b = shape(); if (!still) kick(b, W / 2 + (x - 0.5) * b.w, b.top + y * b.h, v ? -95 : 60, 7); wake(); },
      pull(v) { held = v !== null; if (v !== null) p.to = v; wake(); },
      at: () => u,
      wake,
    };
    const fit = () => {
      u = el.clientWidth / 340;
      el.style.setProperty("--m", `${M * u}px`);
      const put = (n: HTMLElement, w: number, h: number) => { n.style.width = `${w * u}px`; n.style.height = `${h * u}px`; };
      put(pill, PILL.w, PILL.h); put(tile, TILE.w, TILE.h);
      pill.style.bottom = tile.style.bottom = "0";
      pill.style.padding = `0 ${24 * u}px`; tile.style.padding = `${30 * u}px ${26 * u}px ${26 * u}px`;
      draw();
    };
    const size = new ResizeObserver(fit);
    size.observe(el);
    fit();
    return () => { size.disconnect(); removeEventListener("pointermove", near); cancelAnimationFrame(raf); engine.current = null; };
  }, []);

  useEffect(() => { engine.current?.to(on); }, [on]);

  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), n = root.current!.querySelector<HTMLElement>(".swl-p")!;
    const o = n.getBoundingClientRect();
    n.style.setProperty("--x", `${(((e.clientX - o.left) / o.width) * 100).toFixed(1)}%`);
    n.style.setProperty("--y", `${(((e.clientY - o.top) / o.height) * 100).toFixed(1)}%`);
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as const;
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    skip.current = false;
    if (e.button) return;
    engine.current?.press(true, ...spot(e));
    if (e.pointerType === "touch") return; // a finger taps, and scrolls the page
    hand.current = { y: e.clientY, from: on ? 1 : 0, moved: false, v: 0, last: e.clientY, at: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const h = hand.current;
    if (!h) return;
    if (Math.abs(e.clientY - h.y) > 5) h.moved = true;
    if (!h.moved) return;
    h.v = h.v * 0.6 + ((h.last - e.clientY) / Math.max(1, e.timeStamp - h.at)) * 0.4;
    h.last = e.clientY; h.at = e.timeStamp;
    const t = h.from + (h.y - e.clientY) / ((TILE.h - PILL.h) * (engine.current?.at() ?? 1));
    engine.current?.pull(t > 1 ? 1 + (t - 1) * 0.12 : t < 0 ? t * 0.06 : t);
  };
  const up = (e: PointerEvent<HTMLButtonElement>) => {
    engine.current?.press(false);
    const h = hand.current;
    hand.current = null;
    if (!h?.moved) return;
    skip.current = true; // the click that follows is not a tap
    const t = h.from + (h.y - e.clientY) / ((TILE.h - PILL.h) * (engine.current?.at() ?? 1)), v = e.timeStamp - h.at < 80 ? h.v : 0;
    const next = v > 0.4 ? true : v < -0.4 ? false : t > 0.5;
    engine.current?.to(next);
    if (next !== on) { set(next); if (open !== undefined) engine.current?.to(open); }
  };
  const keys = (e: KeyboardEvent) => { if (e.key === "Escape" && on) { e.stopPropagation(); set(false); } };

  return (
    <div ref={root} className={`swl${className ? ` ${className}` : ""}`} data-on={on || undefined} onKeyDown={keys} style={{ maxWidth: size, "--swl-l": light ?? "#fff", "--swl-g": glass, "--swl-i": ink, "--swl-j": barInk, ...style } as CSSProperties}>
      <style href="aceternal-swell" precedence="default">{CSS}</style>
      <svg className="swl-air" viewBox={`0 0 ${W} ${H}`} aria-hidden>
        <radialGradient id={`${id}a`}><stop stopOpacity=".8" /><stop offset=".26" stopOpacity=".42" /><stop offset=".58" stopOpacity=".14" /><stop offset="1" stopOpacity="0" /></radialGradient>
        <circle cx={W / 2} cy={H * 0.64} r={W * 2.1} fill={`url(#${id}a)`} />
      </svg>
      {track ? <div className="swl-t" aria-hidden /> : null}
      <svg className="swl-v swl-d" viewBox={`0 0 ${W} ${H}`} aria-hidden>
        {/* The shadow falls around the glass, not through it. */}
        <clipPath id={`${id}o`}><path data-hole clipRule="evenodd" /></clipPath>
        <g clipPath={`url(#${id}o)`}><path data-edge fill="#000" opacity=".34" transform="translate(0 12)" style={{ filter: "blur(11px)" }} /></g>
        <ellipse data-spill cx={W / 2 + 10} cy={H - 6} rx="110" ry="9" fill={light ?? glass} style={{ filter: "blur(7px)" }} />
      </svg>
      <div className="swl-b" aria-hidden><i className="swl-m" /><i className="swl-on"><b /><b /></i><i className="swl-p" /></div>
      <button type="button" className="swl-k" aria-expanded={on} aria-label={label} onClick={() => { if (skip.current) skip.current = false; else set(!on); }} onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onPointerLeave={() => { if (!hand.current) engine.current?.press(false); }} onPointerCancel={() => { hand.current = null; engine.current?.press(false); engine.current?.to(on); }} />
      <span className="swl-h" aria-hidden />
      <div className="swl-c bar" aria-hidden={on}>{bar}</div>
      <div className="swl-c tile" inert={!on}>{children}</div>
      <svg className="swl-v" viewBox={`0 0 ${W} ${H}`} aria-hidden style={{ zIndex: 3 }}>
        <defs>
          <clipPath id={`${id}c`}><path data-edge /></clipPath>
          <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="20" y1="90" x2="320" y2={H}><stop offset="0" stopColor="#fff" /><stop offset=".4" stopColor="#fff" stopOpacity=".35" /><stop offset=".68" stopColor="#fff" stopOpacity=".4" /><stop offset="1" stopColor="#fff" /></linearGradient>
        </defs>
        <g clipPath={`url(#${id}c)`} fill="none">
          <path data-edge stroke="#1b2430" strokeOpacity=".1" strokeWidth="9" transform="translate(-2 -5)" style={{ filter: "blur(6px)" }} />
          <path data-edge stroke="#fff" strokeOpacity=".7" strokeWidth="9" style={{ filter: "blur(4px)" }} />
          <path data-edge stroke={`url(#${id}g)`} strokeWidth="3" />
        </g>
        <path data-shine fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="4" strokeLinecap="round" style={{ filter: "blur(.6px)" }} />
      </svg>
    </div>
  );
}
