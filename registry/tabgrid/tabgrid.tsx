"use client";

/**
 * TabGrid: open pages that shrink into a grid and grow back out of it. Flick one away and the others close ranks.
 *
 * The idea comes from the tab overview in Safari. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from "react";

export type GridTab = { id: string; title: string; content: ReactNode };

export type TabGridProps = {
  tabs: GridTab[];
  onClose: (id: string) => void;
  /** Adds a page and returns its id, so that it can open. */
  onAdd?: () => string;
  /** Id of the page that is open at first. Leave it out to begin with the grid. */
  start?: string;
  onOpen?: (id: string | null) => void;
  height?: number;
  /** Colour behind the grid. */
  desk?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.tbg{box-sizing:border-box;width:100%;color:var(--tbg-i);background:var(--tbg-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.tbg *{box-sizing:border-box}
.tbg p,.tbg ul,.tbg ol{margin:0;padding:0;list-style:none}
:where(.tbg) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.tbg :focus-visible{outline:3px solid var(--tbg-i);outline-offset:2px}
.tbg{position:relative;isolation:isolate;border-radius:26px;clip-path:inset(0 round 26px)}
.tbg-desk{position:relative;border-radius:26px 26px 0 0;overflow:hidden auto;scrollbar-width:none;background:var(--tbg-d)}.tbg-desk::-webkit-scrollbar{display:none}.tbg-desk[data-open]{overflow:hidden}
.tbg-t{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform .52s cubic-bezier(.3,.95,.25,1),opacity .3s;touch-action:pan-y}.tbg-t[data-drag]{transition:none}
.tbg-p{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;background:var(--tbg-p);transition:transform .52s cubic-bezier(.3,.95,.25,1),border-radius .52s;box-shadow:0 0 0 1px rgb(0 0 0/.06)}.tbg-s{height:100%;border-radius:inherit;overflow:auto;scrollbar-width:none}.tbg-s::-webkit-scrollbar{display:none}
.tbg-hit{position:absolute;left:0;top:0;border:0;padding:0;background:none;border-radius:16px;cursor:pointer;z-index:1}
.tbg-n{position:absolute;left:4px;right:4px;font-size:15px;font-weight:600;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:opacity .25s;color:var(--tbg-i);pointer-events:none}
.tbg-x{position:absolute;right:-1px;top:-1px;width:46px;height:46px;border:0;padding:0;background:none;display:grid;place-items:center;cursor:pointer;z-index:2;transition:opacity .2s}.tbg-x span{width:28px;height:28px;border-radius:50%;background:#111113;color:#fff;display:grid;place-items:center}
.tbg-bar{position:relative;z-index:5;height:64px;padding:0 10px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;background:var(--tbg-p);font-weight:600}.tbg-bar>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tbg-bar button{height:46px;min-width:46px;padding:0 12px;border:0;border-radius:23px;background:none;font-weight:650;cursor:pointer;display:grid;place-items:center}.tbg-bar button:hover{background:color-mix(in srgb,var(--tbg-i) 9%,transparent)}.tbg-bar button:last-child{justify-self:end}.tbg-bar button:first-child{justify-self:start}
.tbg-num{display:grid;place-items:center;min-width:26px;height:26px;padding:0 4px;border:2.500px solid currentColor;border-radius:8px;font-size:15px;font-variant-numeric:tabular-nums}
.tbg-none{position:absolute;inset:0;display:grid;place-items:center;font-size:19px;font-weight:600}
@media (prefers-reduced-motion:reduce){.tbg,.tbg *{transition:none!important;animation:none!important}}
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

const Plus = () => <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" aria-hidden><path d="M12 4v16M4 12h16" /></svg>;

export function TabGrid({ tabs, onClose, onAdd, start, onOpen, height = 560, desk = "#dfe3ea", ink = "#111113", paper = "#ffffff", className, style }: TabGridProps) {
  const area = useRef<HTMLDivElement>(null);
  const [w] = useSize(area, [760, height - 64]);
  const h = height - 64;
  const [open, setOpen] = useState<string | null>(start ?? null);
  const [top, setTop] = useState(0);
  const [front, setFront] = useState(start ?? "");
  const [pull, setPull] = useState<{ id: string; x: number; gone: boolean } | null>(null);
  const hand = useRef<{ id: string; x: number; y: number; far: boolean; lx: number; t: number; v: number } | null>(null);
  const dragged = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const cols = w < 560 ? 2 : 3, gap = w < 560 ? 14 : 22, tw = (w - gap * (cols + 1)) / cols, s = tw / w, th = Math.min(h * s, tw * 1.15), line = th + 42;
  const full = gap + Math.ceil(tabs.length / cols) * line;
  const shown = open !== null && tabs.some((t) => t.id === open) ? open : null;
  const go = (id: string | null) => { setTop(area.current?.scrollTop ?? 0); if (id) setFront(id); setOpen(id); onOpen?.(id); };
  const drop = (id: string, dir = 0) => {
    if (pull?.gone) return;
    setPull({ id, x: dir * (w * 0.8), gone: true });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setPull(null); onClose(id); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220);
  };
  const add = () => { const id = onAdd?.(); if (id) { setFront(id); requestAnimationFrame(() => requestAnimationFrame(() => go(id))); } };
  const down = (id: string) => (e: PointerEvent) => { dragged.current = false; if (!e.button && !shown && !pull) hand.current = { id, x: e.clientX, y: e.clientY, far: false, lx: e.clientX, t: e.timeStamp, v: 0 }; };
  const move = (e: PointerEvent<HTMLElement>) => {
    const p = hand.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    if (!p.far) {
      if (Math.abs(e.clientY - p.y) > 9 && Math.abs(dx) < 9) { hand.current = null; return; }
      if (Math.abs(dx) < 7) return;
      p.far = dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    p.v = p.v * 0.5 + ((e.clientX - p.lx) / Math.max(1, e.timeStamp - p.t)) * 0.5;
    p.lx = e.clientX; p.t = e.timeStamp;
    setPull({ id: p.id, x: dx, gone: false });
  };
  const up = () => {
    const p = hand.current;
    hand.current = null;
    if (!p?.far) return;
    const x = p.lx - p.x;
    if (Math.abs(x) > tw * 0.5 || (Math.abs(p.v) > 0.6 && x * p.v > 0)) drop(p.id, Math.sign(x));
    else setPull(null);
  };
  const title = shown ? tabs.find((t) => t.id === shown)!.title : `${tabs.length} ${tabs.length === 1 ? "page" : "pages"}`;
  return (
    <div className={`tbg${className ? ` ${className}` : ""}`} style={{ "--tbg-i": ink, "--tbg-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-tabgrid" precedence="default">{CSS}</style>
      <div ref={area} className="tbg-desk" data-open={shown ? "" : undefined} style={{ height: h, "--tbg-d": desk } as CSSProperties} onKeyDown={(e) => { if (e.key === "Escape" && shown) { e.stopPropagation(); go(null); } }}>
        <div style={{ height: full }} />
        {tabs.map((t, i) => {
          const on = t.id === shown, mine = pull?.id === t.id ? pull : null;
          const x = on ? 0 : gap + (i % cols) * (tw + gap) + (mine?.x ?? 0), y = on ? top : gap + Math.floor(i / cols) * line;
          return (
            <div key={t.id} className="tbg-t" data-drag={mine && !mine.gone ? "" : undefined} style={{ width: tw, height: th, transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${mine?.gone && !mine.x ? " scale(.7)" : ""}`, opacity: mine?.gone ? 0 : 1, zIndex: on ? 4 : t.id === front ? 3 : 1 }} onPointerDown={down(t.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { hand.current = null; setPull(null); }}>
              <div className="tbg-p" inert={!on} style={{ width: w, height: on ? h : th / s, transform: `scale(${on ? 1 : s})`, borderRadius: on ? "26px 26px 0 0" : 16 / s, transitionProperty: "transform,border-radius,height" }}><div className="tbg-s">{t.content}</div></div>
              {!on ? <>
                <button type="button" className="tbg-hit" aria-label={`Open ${t.title}`} style={{ width: tw, height: th }} onClick={() => { if (!dragged.current) go(t.id); }} />
                <button type="button" className="tbg-x" aria-label={`Close ${t.title}`} onClick={() => { if (!dragged.current) drop(t.id); }}><span><svg width="14" height="14" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg></span></button>
              </> : null}
              <div className="tbg-n" style={{ top: th + 9, opacity: on ? 0 : 1 }} aria-hidden>{t.title}</div>
            </div>
          );
        })}
        {!tabs.length ? <div className="tbg-none">No pages open</div> : null}
      </div>
      <div className="tbg-bar">
        {onAdd ? <button type="button" aria-label="New page" onClick={add}><Plus /></button> : <i />}
        <span role="status">{title}</span>
        {shown ? <button type="button" aria-label={`Show all ${tabs.length} pages`} onClick={() => go(null)}><span className="tbg-num">{tabs.length}</span></button> : <button type="button" disabled={!tabs.length} style={{ opacity: tabs.length ? 1 : 0.4 }} onClick={() => go(tabs.some((t) => t.id === front) ? front : (tabs[0]?.id ?? null))}>Done</button>}
      </div>
    </div>
  );
}
