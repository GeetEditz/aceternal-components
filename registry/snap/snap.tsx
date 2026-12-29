"use client";

/**
 * Snap: windows that fit themselves together. Pull one to an edge for a half or a corner, or up to the top to choose from layouts, and it shows where it will land.
 *
 * The idea comes from Windows 11. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

/** Left, top, width and height, as parts of the area from 0 to 1. */
export type SnapRect = [number, number, number, number];
export type SnapWindow = { id: string; title: string; content: ReactNode };
export type SnapPlace = {
  id: string;
  at: SnapRect;
  /** The size it had before it was fitted in. Empty while it floats. */
  free?: SnapRect;
};
export type SnapProps = {
  windows: SnapWindow[];
  /** Where each window is. The last one lies on top. */
  value: SnapPlace[];
  onChange: (v: SnapPlace[]) => void;
  /** The layouts offered at the top. */
  layouts?: SnapRect[][];
  height?: number | string;
  /** What lies behind the windows: any CSS background. */
  background?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.snp{box-sizing:border-box;width:100%;color:var(--snp-i);background:var(--snp-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.snp *{box-sizing:border-box}
.snp p,.snp ul,.snp ol{margin:0;padding:0;list-style:none}
:where(.snp) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.snp :focus-visible{outline:3px solid var(--snp-i);outline-offset:2px}
.snp{position:relative;overflow:hidden;border-radius:26px;isolation:isolate}
.snp-w{position:absolute;padding:5px;transition:left .42s cubic-bezier(.2,1.150,.35,1),top .42s cubic-bezier(.2,1.150,.35,1),width .42s cubic-bezier(.2,1.150,.35,1),height .42s cubic-bezier(.2,1.150,.35,1)}.snp-w[data-held]{transition:width .25s cubic-bezier(.2,.9,.3,1),height .25s cubic-bezier(.2,.9,.3,1)}
.snp-b{height:100%;display:flex;flex-direction:column;overflow:hidden;border-radius:14px;background:var(--snp-p);box-shadow:0 0 0 1px #0000001f,0 12px 28px -12px #00000070;transition:box-shadow .25s}.snp-w[data-held] .snp-b{box-shadow:0 0 0 1px #0000001f,0 34px 60px -18px #0000009c}
.snp-t{flex:none;display:flex;align-items:center;height:48px;border-bottom:1px solid color-mix(in srgb,var(--snp-i) 11%,var(--snp-p))}.snp-g{flex:1;min-width:0;height:100%;display:flex;align-items:center;padding:0 0 0 16px;border:0;background:none;text-align:left;font-weight:650!important;white-space:nowrap;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}.snp-g:active{cursor:grabbing}.snp .snp-g:focus-visible,.snp .snp-m:focus-visible{outline-offset:-4px;border-radius:14px}
.snp-m{width:48px;height:48px;flex:none;display:grid;place-items:center;border:0;padding:0;background:none;cursor:pointer}
.snp-c{flex:1;min-height:0;overflow:hidden}
.snp-h{position:absolute;padding:5px;pointer-events:none;transition:all .28s cubic-bezier(.2,.9,.3,1)}.snp-h::before{content:"";display:block;height:100%;border-radius:14px;background:color-mix(in srgb,var(--snp-a) 34%,transparent);border:3px solid var(--snp-a)}
.snp-l{position:absolute;top:0;left:50%;display:flex;gap:10px;padding:12px;border-radius:0 0 22px 22px;background:var(--snp-p);transform:translate(-50%,-112%);transition:transform .38s cubic-bezier(.2,1.1,.35,1);pointer-events:none}.snp-l[data-on]{box-shadow:0 18px 40px -14px #0000008c}.snp-l[data-on="peek"]{transform:translate(-50%,-78%)}.snp-l[data-on="full"]{transform:translate(-50%,0)}
.snp-l>div{position:relative;width:92px;height:62px;border-radius:9px}.snp-l span{position:absolute;padding:2px}.snp-l span::before{content:"";display:block;height:100%;border-radius:6px;background:color-mix(in srgb,var(--snp-i) 17%,var(--snp-p));transition:background .12s}.snp-l span[data-on]::before{background:var(--snp-a)}
@media (max-width:560px){.snp-g{padding-left:12px}.snp-m{width:44px}.snp-l{gap:7px;padding:9px}.snp-l>div{width:72px;height:56px}}
@media (prefers-reduced-motion:reduce){.snp,.snp *{transition:none!important;animation:none!important}}
`;

const HALF: SnapRect[] = [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]];
const LAYOUTS: SnapRect[][] = [HALF, [[0, 0, 0.64, 1], [0.64, 0, 0.36, 1]], [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]], [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]]];
const FULL: SnapRect = [0, 0, 1, 1];
const pct = (r: SnapRect): CSSProperties => ({ left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${r[2] * 100}%`, height: `${r[3] * 100}%` });

export function Snap({ windows, value, onChange, layouts = LAYOUTS, height = 560, background = "#274690", ink = "#111113", paper = "#ffffff", accent = "#2f7bff", className, style }: SnapProps) {
  const area = useRef<HTMLDivElement>(null);
  const hand = useRef<{ id: string; dx: number; dy: number; x: number; y: number; moved: boolean; rect: SnapRect } | null>(null);
  const [held, setHeld] = useState<{ id: string; at: SnapRect } | null>(null);
  const [land, setLand] = useState<SnapRect | null>(null);
  const [cell, setCell] = useState("");
  const [menu, setMenu] = useState<"" | "peek" | "full">("");

  const put = (id: string, at: SnapRect, fit: boolean) => { const p = value.find((v) => v.id === id)!; onChange([...value.filter((v) => v.id !== id), fit ? { id, at, free: p.free ?? p.at } : { id, at }]); };
  const top = (id: string) => { if (value.at(-1)?.id !== id) onChange([...value.filter((v) => v.id !== id), value.find((v) => v.id === id)!]); };
  const down = (e: PointerEvent, p: SnapPlace) => {
    if (e.button) return;
    const r = area.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, size = p.free ?? p.at;
    // A fitted window gets its old size back, and the hand keeps its place along the bar.
    const along = (x - p.at[0]) / p.at[2];
    hand.current = { id: p.id, dx: along * size[2], dy: y - p.at[1], x: e.clientX, y: e.clientY, moved: false, rect: size };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    if (!h.moved && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 6) return;
    if (!h.moved) { h.moved = true; top(h.id); }
    const r = area.current!.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, x = px / r.width, y = py / r.height;
    setHeld({ id: h.id, at: [x - h.dx, Math.max(0, y - h.dy), h.rect[2], h.rect[3]] });
    const mid = Math.abs(px - r.width / 2) < Math.min(260, r.width * 0.36), up = menu === "full" ? py < 118 : py < 44;
    setMenu(mid && up ? "full" : "peek");
    const c = mid && up ? document.elementsFromPoint(e.clientX, e.clientY).find((n) => n instanceof HTMLElement && n.dataset.cell && area.current!.contains(n)) as HTMLElement | undefined : undefined;
    setCell(c?.dataset.cell ?? "");
    if (c) { const [a, b] = c.dataset.cell!.split("-").map(Number); return setLand(layouts[a!]![b!]!); }
    const E = 34, L = px < E, R = px > r.width - E, T = py < r.height * 0.24, B = py > r.height * 0.76;
    if (mid && up) setLand(null);
    else if (L || R) setLand([R ? 0.5 : 0, B ? 0.5 : 0, 0.5, T || B ? 0.5 : 1]);
    else setLand(py < 14 ? FULL : null);
  };
  const up = () => {
    const h = hand.current;
    hand.current = null;
    if (h?.moved && held) put(h.id, land ?? [Math.max(-held.at[2] * 0.5, Math.min(1 - held.at[2] * 0.5, held.at[0])), Math.min(0.88, held.at[1]), held.at[2], held.at[3]], !!land);
    else if (h) top(h.id);
    setHeld(null); setLand(null); setMenu(""); setCell("");
  };
  const flip = (p: SnapPlace) => (p.free && p.at.join() === FULL.join() ? put(p.id, p.free, false) : put(p.id, FULL, true));
  const keys = (e: KeyboardEvent, p: SnapPlace) => {
    const [x, , w, h] = p.at, left: SnapRect = [0, 0, 0.5, 1], right: SnapRect = [0.5, 0, 0.5, 1];
    if (e.key === "ArrowLeft") put(p.id, left, true);
    else if (e.key === "ArrowRight") put(p.id, right, true);
    else if (e.key === "ArrowUp") put(p.id, p.free && w === 0.5 && h === 1 ? [x, 0, 0.5, 0.5] : FULL, true);
    else if (e.key === "ArrowDown") { if (p.free) put(p.id, w === 0.5 && h === 1 ? [x, 0.5, 0.5, 0.5] : p.free, w === 0.5 && h === 1); }
    else return;
    e.preventDefault();
  };
  return (
    <div className={`snp${className ? ` ${className}` : ""}`} style={{ "--snp-i": ink, "--snp-p": paper, "--snp-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-snap" precedence="default">{CSS}</style>
      <div ref={area} style={{ position: "relative", height, background, overflow: "hidden" }}>
        {land ? <div className="snp-h" style={{ ...pct(land), zIndex: 40 }} /> : null}
        {windows.map((w) => {
          const p = value.find((v) => v.id === w.id);
          if (!p) return null;
          const on = held?.id === w.id;
          return (
            <div key={w.id} className="snp-w" data-held={on || undefined} role="group" aria-label={w.title} style={{ ...pct(on ? held.at : p.at), zIndex: on ? 45 : 1 + value.indexOf(p) }}>
              <div className="snp-b">
                <div className="snp-t">
                  <button type="button" className="snp-g" aria-label={`${w.title}. Move with the arrow keys`} onPointerDown={(e) => down(e, p)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={() => flip(p)} onKeyDown={(e) => keys(e, p)}>{w.title}</button>
                  <button type="button" className="snp-m" aria-label={p.at.join() === FULL.join() ? `Make ${w.title} smaller` : `Fill the area with ${w.title}`} onClick={() => flip(p)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>{p.at.join() === FULL.join() ? <path d="M5 5V2h9v9h-3M2 5h9v9H2z" /> : <rect x="2.500" y="2.500" width="11" height="11" rx="1.500" />}</svg></button>
                </div>
                <div className="snp-c" onPointerDown={() => top(w.id)}>{w.content}</div>
              </div>
            </div>
          );
        })}
        <div className="snp-l" data-on={menu || undefined} style={{ zIndex: 50 }} aria-hidden>{layouts.map((l, a) => <div key={a}>{l.map((r, b) => <span key={b} data-cell={`${a}-${b}`} data-on={cell === `${a}-${b}` || undefined} style={{ ...pct(r), pointerEvents: menu === "full" ? "auto" : "none" }} />)}</div>)}</div>
      </div>
    </div>
  );
}
