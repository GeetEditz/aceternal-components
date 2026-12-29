"use client";

/**
 * Minimap: a long text with a small picture of itself beside it. Take hold of the window on the small one to run through the whole thing.
 *
 * The idea comes from Visual Studio Code. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type MinimapProps = {
  /** The text. It is drawn twice, so avoid ids in it. */
  children: ReactNode;
  height?: number | string;
  /** Width of the small one in pixels. On a narrow screen it takes less. */
  map?: number;
  /** Finds what should stand out on the small one, as a CSS selector, such as "mark". */
  mark?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.mmp{box-sizing:border-box;width:100%;color:var(--mmp-i);background:var(--mmp-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.mmp *{box-sizing:border-box}
.mmp p,.mmp ul,.mmp ol{margin:0;padding:0;list-style:none}
:where(.mmp) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.mmp :focus-visible{outline:3px solid var(--mmp-i);outline-offset:2px}
.mmp{display:flex;gap:18px;overflow:hidden}
.mmp-s{flex:1;min-width:0;height:100%;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;outline-offset:-3px!important}.mmp-s::-webkit-scrollbar{display:none}
.mmp-m{position:relative;flex:none;height:100%;overflow:hidden;border-radius:12px;background:color-mix(in srgb,var(--mmp-i) 5%,var(--mmp-p));touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.mmp-i{position:absolute;left:0;top:0;width:100%;will-change:transform}.mmp-c{transform-origin:0 0;pointer-events:none}
.mmp-k{position:absolute;left:0;right:0;border-radius:2px;background:var(--mmp-a);pointer-events:none}
.mmp-w{position:absolute;left:0;right:0;border-radius:10px;background:color-mix(in srgb,var(--mmp-a) 15%,transparent);box-shadow:inset 0 0 0 2.500px var(--mmp-a);cursor:grab;transition:background .15s}.mmp-w:hover{background:color-mix(in srgb,var(--mmp-a) 23%,transparent)}.mmp-m:active .mmp-w{cursor:grabbing;background:color-mix(in srgb,var(--mmp-a) 28%,transparent)}
@media (prefers-reduced-motion:reduce){.mmp,.mmp *{transition:none!important;animation:none!important}}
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

export function Minimap({ children, height = 560, map: most = 128, mark, label = "Text", ink = "#111113", paper = "#ffffff", accent = "#1f5bff", className, style }: MinimapProps) {
  const root = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), win = useRef<HTMLDivElement>(null), all = useRef<HTMLDivElement>(null);
  const [bw, bh] = useSize(body, [640, 2000]), [, vh] = useSize(view, [640, 560]);
  const [marks, setMarks] = useState<{ y: number; h: number }[]>([]);
  const hand = useRef<{ y: number; from: number } | null>(null), glide = useRef(0);
  const [full] = useSize(root, [820, 560]), map = Math.round(Math.max(48, Math.min(most, full * 0.17)));
  const k = map / Math.max(1, bw), mh = bh * k, wh = Math.min(vh, Math.max(28, vh * k));
  // When the small one is longer than its place, it moves along too, so its ends meet the ends of the text.
  const room = Math.min(vh, mh) - wh, far = Math.max(1, bh - vh);

  useEffect(() => {
    const s = view.current!;
    const put = () => { const p = Math.max(0, Math.min(1, s.scrollTop / far)); win.current!.style.transform = `translateY(${(p * Math.max(0, room)).toFixed(2)}px)`; all.current!.style.transform = `translateY(${(-p * Math.max(0, mh - vh)).toFixed(2)}px)`; win.current!.setAttribute("aria-valuenow", String(Math.round(p * 100))); };
    put();
    s.addEventListener("scroll", put, { passive: true });
    return () => s.removeEventListener("scroll", put);
  }, [far, room, mh, vh]);
  useEffect(() => {
    const top = body.current!.getBoundingClientRect().top;
    const id = requestAnimationFrame(() => setMarks(mark ? [...body.current!.querySelectorAll(mark)].flatMap((e) => [...e.getClientRects()]).map((r) => ({ y: r.top - top, h: r.height })) : []));
    return () => cancelAnimationFrame(id);
  }, [mark, bw, bh, children]);
  useEffect(() => () => cancelAnimationFrame(glide.current), []);

  const to = (y: number) => {
    cancelAnimationFrame(glide.current);
    const s = view.current!, goal = Math.max(0, Math.min(far, y));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { s.scrollTop = goal; return; }
    let at = s.scrollTop;
    const go = () => { at += (goal - at) * 0.2; if (Math.abs(goal - at) < 0.6) { s.scrollTop = goal; return; } s.scrollTop = at; glide.current = requestAnimationFrame(go); };
    go();
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    const s = view.current!, r = e.currentTarget.getBoundingClientRect(), y = e.clientY - r.top, p = s.scrollTop / far, w = p * Math.max(0, room);
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(glide.current);
    if (y < w || y > w + wh) { const goal = (y + p * Math.max(0, mh - vh)) / k - vh / 2; to(goal); hand.current = null; return; }
    hand.current = { y: e.clientY, from: s.scrollTop };
  };
  const move = (e: PointerEvent) => { const h = hand.current; if (h && room > 0) view.current!.scrollTop = h.from + ((e.clientY - h.y) / room) * far; };
  const keys = (e: KeyboardEvent) => { const s = view.current!.scrollTop, y = { ArrowDown: s + 60, ArrowUp: s - 60, PageDown: s + vh * 0.9, PageUp: s - vh * 0.9, Home: 0, End: far }[e.key]; if (y === undefined) return; e.preventDefault(); to(y); };
  return (
    <div ref={root} className={`mmp${className ? ` ${className}` : ""}`} style={{ "--mmp-i": ink, "--mmp-p": paper, "--mmp-a": accent, height, ...style } as CSSProperties}>
      <style href="aceternal-minimap" precedence="default">{CSS}</style>
      <div ref={view} className="mmp-s" tabIndex={0} role="region" aria-label={label} onPointerDown={() => cancelAnimationFrame(glide.current)} onWheel={() => cancelAnimationFrame(glide.current)}><div ref={body}>{children}</div></div>
      <div className="mmp-m" style={{ width: map }} onPointerDown={down} onPointerMove={move} onPointerUp={() => { hand.current = null; }} onPointerCancel={() => { hand.current = null; }} onWheel={(e) => { view.current!.scrollTop += e.deltaY; }}>
        <div ref={all} className="mmp-i"><div className="mmp-c" aria-hidden inert style={{ width: bw, height: bh, transform: `scale(${k})` }}>{children}</div>{marks.map((m, i) => <i key={i} className="mmp-k" style={{ top: m.y * k, height: Math.max(4, m.h * k) }} />)}</div>
        <div ref={win} className="mmp-w" role="slider" tabIndex={0} aria-label={`${label}: place`} aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} style={{ height: wh }} onKeyDown={keys} />
      </div>
    </div>
  );
}
