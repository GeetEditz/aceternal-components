"use client";

/**
 * PageTurn: a book on the screen. Take a page by its corner and it folds over under your finger, with the next one already below.
 *
 * The idea comes from the page curl in Apple Books. This is an independent version of it.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type PageTurnProps = {
  pages: ReactNode[];
  /** The page to open at. */
  start?: number;
  onPage?: (page: number) => void;
  label?: string;
  /** Height of a page for a width of 1. */
  ratio?: number;
  /** Below this width it shows one page instead of two. */
  narrow?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.pgt{box-sizing:border-box;width:100%;color:var(--pgt-i);background:var(--pgt-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.pgt *{box-sizing:border-box}
.pgt p,.pgt ul,.pgt ol{margin:0;padding:0;list-style:none}
:where(.pgt) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.pgt :focus-visible{outline:3px solid var(--pgt-i);outline-offset:2px}
.pgt{background:none}
.pgt-book{position:relative;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;border-radius:6px;filter:drop-shadow(0 14px 18px rgb(0 0 0/.18))}.pgt-book:active{cursor:grabbing}
.pgt-clip{position:absolute;inset:0;border-radius:6px}.pgt-clip[data-one]{overflow:hidden}
.pgt-page{position:absolute;top:0;background:var(--pgt-p);overflow:hidden;transform-origin:0 0}
.pgt-page[data-l]{box-shadow:inset -26px 0 26px -22px rgb(0 0 0/.24)}.pgt-page[data-r]{box-shadow:inset 26px 0 26px -22px rgb(0 0 0/.24)}
.pgt-shade{position:absolute;inset:0;pointer-events:none;overflow:visible;width:100%;height:100%}
.pgt-foot{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:20px;font-variant-numeric:tabular-nums}.pgt-foot button{width:48px;height:48px;border:0;border-radius:50%;background:color-mix(in srgb,var(--pgt-i) 10%,transparent);display:grid;place-items:center;cursor:pointer}.pgt-foot button:disabled{opacity:.35;cursor:default}.pgt-foot span{min-width:9em;text-align:center;font-weight:600}
@media (prefers-reduced-motion:reduce){.pgt,.pgt *{transition:none!important;animation:none!important}}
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

type P = [number, number];
/** The part of a shape on one side of a line. */
const side = (shape: P[], m: P, n: P, keep: 1 | -1) => {
  const out: P[] = [], f = (p: P) => ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]) * keep;
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length]!, fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if (fa >= 0 !== fb >= 0) { const k = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  });
  return out;
};
const css = (s: P[]) => (s.length > 2 ? `polygon(${s.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})` : "polygon(0 0,0 0,0 0)");

export function PageTurn({ pages, start = 0, onPage, label = "Book", ratio = 1.4, narrow = 560, ink = "#111113", paper = "#ffffff", className, style }: PageTurnProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [w] = useSize(box, [860, 0]);
  const one = w < narrow;
  const W = one ? w : w / 2, H = W * ratio, per = one ? 1 : 2;
  const last = one ? pages.length - 1 : Math.ceil(pages.length / 2) - 1;
  const [first, setFirst] = useState(start);
  const now = Math.min(last, Math.floor(first / per));
  // The sheet being turned: which one, where its corner is, and which corner.
  const [fold, setFold] = useState<{ sheet: number; p: P; cy: number } | null>(null);
  const live = useRef(fold);
  const raf = useRef(0);
  const hand = useRef<{ x: number; y: number; dir: 1 | -1; far: boolean; v: number; lx: number; t: number } | null>(null);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const show = (f: typeof fold) => { live.current = f; setFold(f); };
  /** A sheet cannot be pulled further than it is wide. */
  const hold = ([x, y]: P, cy: number): P => {
    let px = x, py = y;
    for (const [oy, r] of [[H - cy, Math.hypot(W, H)], [cy, W]] as const) { const d = Math.hypot(px, py - oy); if (d > r) { px *= r / d; py = oy + ((py - oy) * r) / d; } }
    return [px, py];
  };
  const land = (sheet: number, turned: boolean) => { const n = sheet + (turned ? 1 : 0); show(null); setFirst(n * per); if (n !== now) onPage?.(n * per); };
  const fly = (sheet: number, from: P, cy: number, turned: boolean, lift = 0) => {
    cancelAnimationFrame(raf.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return land(sheet, turned);
    const to: P = [turned ? -W : W, cy], ms = 260 + 380 * (Math.abs(to[0] - from[0]) / (2 * W));
    let t0 = 0;
    const tick = (n: number) => {
      t0 ||= n;
      const t = Math.min(1, (n - t0) / ms), e = lift ? (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2) : 1 - (1 - t) ** 3;
      if (t >= 1) return land(sheet, turned);
      show({ sheet, cy, p: hold([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + (cy ? -1 : 1) * Math.sin(Math.PI * e) * lift], cy) });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const can = (dir: 1 | -1) => (dir > 0 ? now < last : now > 0);
  const turn = (dir: 1 | -1, cy = H) => { if (!can(dir) || live.current) return; const s = dir > 0 ? now : now - 1; fly(s, [dir > 0 ? W : -W, cy], cy, dir > 0, H * 0.16); };
  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button || live.current) return;
    const r = box.current!.getBoundingClientRect();
    const dir = (e.clientX - r.left > w * (one ? 0.35 : 0.5) ? 1 : -1) as 1 | -1;
    hand.current = { x: e.clientX, y: e.clientY, dir, far: false, v: 0, lx: e.clientX, t: e.timeStamp };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const h = hand.current;
    if (!h) return;
    const dx = e.clientX - h.x;
    const r = box.current!.getBoundingClientRect(), cy = h.y - r.top < H / 2 ? 0 : H;
    if (!h.far) {
      if (Math.abs(dx) < 6) return;
      if (one) h.dir = dx < 0 ? 1 : -1;
      if (!can(h.dir)) { hand.current = null; return; }
      h.far = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    h.v = h.v * 0.5 + ((e.clientX - h.lx) / Math.max(1, e.timeStamp - h.t)) * 0.5;
    h.lx = e.clientX; h.t = e.timeStamp;
    const y = Math.max(-H * 0.2, Math.min(H * 1.2, cy + (e.clientY - h.y)));
    show({ sheet: h.dir > 0 ? now : now - 1, cy, p: hold([(h.dir > 0 ? W : -W) + dx * (one ? 2 : 1), y], cy) });
  };
  const up = (e: PointerEvent) => {
    const h = hand.current, f = live.current;
    hand.current = null;
    if (!h) return;
    if (!h.far) { const r = box.current!.getBoundingClientRect(); return turn(h.dir, e.clientY - r.top < H / 2 ? 0 : H); }
    if (!f) return;
    // Held still before letting go: then the place decides, not the speed.
    if (e.timeStamp - h.t > 80) h.v = 0;
    fly(f.sheet, f.p, f.cy, Math.abs(h.v) > 0.35 ? h.v < 0 : f.p[0] < 0);
  };
  const L = one ? 0 : W; // where the spine is
  const page = (i: number, s: "l" | "r", more?: CSSProperties, key?: string) => <div key={key ?? s + i} className="pgt-page" data-l={!one && s === "l" ? "" : undefined} data-r={!one && s === "r" ? "" : undefined} style={{ width: W, height: H, left: s === "l" ? L - W : L, ...more }}>{pages[i]}</div>;
  let view: ReactNode;
  if (!fold) view = one ? page(now, "r") : <>{page(now * 2, "l")}{page(now * 2 + 1, "r")}</>;
  else {
    const { sheet: s, p, cy } = fold;
    const c: P = [W, cy], m: P = [(c[0] + p[0]) / 2, (c[1] + p[1]) / 2], len = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1;
    const n: P = len < 1.01 ? [1, 0] : [(c[0] - p[0]) / len, (c[1] - p[1]) / len];
    const rect: P[] = [[0, 0], [W, 0], [W, H], [0, H]];
    const stay = side(rect, m, n, -1), gone = side(rect, m, n, 1);
    const flip = ([x, y]: P): P => { const k = 2 * ((x - m[0]) * n[0] + (y - m[1]) * n[1]); return [x - k * n[0], y - k * n[1]]; };
    const o = flip([W, 0]), a = flip([W - 1, 0]), b = flip([W, 1]);
    const mat = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]].map((v) => v.toFixed(4)).join(",");
    const pts = (q: P[]) => q.map(([x, y]) => `${(x + L).toFixed(1)},${y.toFixed(1)}`).join(" ");
    const front = one ? s : s * 2 + 1, back = one ? -1 : s * 2 + 2, under = one ? s + 1 : s * 2 + 3;
    const soft = Math.min(W * 0.3, len * 0.4);
    view = (
      <>
        {one ? null : page(s * 2, "l")}
        {under < pages.length || one ? page(under, "r") : null}
        {page(front, "r", { clipPath: css(stay) }, "front")}
        <svg className="pgt-shade" aria-hidden>
          <defs>
            <linearGradient id={`${id}under`} gradientUnits="userSpaceOnUse" x1={m[0] + L} y1={m[1]} x2={m[0] + L + n[0] * soft} y2={m[1] + n[1] * soft}><stop stopOpacity=".28" /><stop offset="1" stopOpacity="0" /></linearGradient>
          </defs>
          <polygon points={pts(gone)} fill={`url(#${id}under)`} />
        </svg>
        <div className="pgt-page" style={{ width: W, height: H, left: L, transform: `matrix(${mat})`, clipPath: css(gone.map(([x, y]) => [W - x, y])) }}>{back < 0 ? null : pages[back]}</div>
        <svg className="pgt-shade" aria-hidden>
          <defs>
            <linearGradient id={`${id}back`} gradientUnits="userSpaceOnUse" x1={m[0] + L} y1={m[1]} x2={m[0] + L - n[0] * soft} y2={m[1] - n[1] * soft}><stop stopOpacity=".22" /><stop offset=".22" stopOpacity=".03" /><stop offset=".45" stopOpacity=".1" /><stop offset="1" stopOpacity="0" /></linearGradient>
          </defs>
          <polygon points={pts(gone.map(flip))} fill={`url(#${id}back)`} />
        </svg>
      </>
    );
  }
  const a = now * per + 1, b = Math.min(pages.length, a + per - 1);
  return (
    <div className={`pgt${className ? ` ${className}` : ""}`} style={{ "--pgt-i": ink, "--pgt-p": paper, ...style } as CSSProperties} role="group" aria-label={label}>
      <style href="aceternal-pageturn" precedence="default">{CSS}</style>
      <div ref={box} className="pgt-book" tabIndex={0} role="group" aria-label={`${label}, turn with the arrow keys`} style={{ height: H }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { const f = live.current; hand.current = null; if (f) fly(f.sheet, f.p, f.cy, f.p[0] < 0); }} onKeyDown={(e: KeyboardEvent) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); turn(e.key === "ArrowRight" ? 1 : -1); } }}>
        <div className="pgt-clip" data-one={one ? "" : undefined}>{view}</div>
      </div>
      <div className="pgt-foot">
        <button type="button" aria-label="Page back" disabled={!can(-1)} onClick={() => turn(-1)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg></button>
        <span role="status">{a === b ? `Page ${a}` : `Pages ${a} and ${b}`} of {pages.length}</span>
        <button type="button" aria-label="Next page" disabled={!can(1)} onClick={() => turn(1)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 5l7 7-7 7" /></svg></button>
      </div>
    </div>
  );
}
