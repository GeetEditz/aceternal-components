"use client";

/*
  Sortable: a list you put in order by hand. The row you hold swings with your movement, the others make room, and
  the numbers follow at once. Works with mouse, touch and keyboard. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type SortableItem = { id: string; label: string; content?: ReactNode };

export type SortableProps = {
  items: SortableItem[];
  label: string;
  onChange?: (ids: string[]) => void;
  /** Height of a row and the space between two, in pixels. */
  row?: number;
  gap?: number;
  /** Shows the place of every row. */
  numbers?: boolean;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.srt{position:relative;margin:0;padding:0;list-style:none;width:100%;user-select:none;font-size:16px}
.srt-row{position:absolute;left:0;right:0;top:0;transition:transform .46s cubic-bezier(.25,1.2,.35,1);touch-action:pan-y}
.srt-row[data-held=true]{z-index:5;transition:none}
.srt-face{display:flex;align-items:center;gap:14px;width:100%;height:100%;box-sizing:border-box;padding:0 8px 0 18px;border-radius:16px;cursor:grab;transition:box-shadow .25s,scale .3s cubic-bezier(.2,1.5,.4,1)}
.srt-row[data-held=true] .srt-face{cursor:grabbing;scale:1.03;box-shadow:0 26px 50px -20px rgb(0 0 0/.36)}
.srt-num{position:relative;width:24px;height:24px;overflow:hidden;font-variant-numeric:tabular-nums;flex:none}
.srt-num span{display:block;transition:transform .4s cubic-bezier(.25,1.1,.3,1)}
.srt-num i{display:block;height:24px;line-height:24px;font-style:normal}
.srt-grip{width:44px;height:44px;border:0;border-radius:12px;background:none;color:inherit;display:grid;place-items:center;cursor:inherit;touch-action:none;margin-left:auto}
.srt-grip:focus-visible{outline:2px solid currentColor;outline-offset:-3px}
@media(prefers-reduced-motion:reduce){.srt *{transition:none!important}}
`;

export function Sortable({ items, label, onChange, row = 64, gap = 8, numbers = true, ink = "#111113", paper = "#ffffff", className, style }: SortableProps) {
  const root = useRef<HTMLUListElement>(null);
  const [order, setOrder] = useState(() => items.map((i) => i.id));
  const [held, setHeld] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const live = useRef(order);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  const pitch = row + gap;
  const n = items.length;

  const place = (id: string, to: number) => {
    const next = live.current.filter((x) => x !== id);
    next.splice(Math.max(0, Math.min(n - 1, to)), 0, id);
    if (next.join() === live.current.join()) return;
    live.current = next;
    setOrder(next);
  };
  const grab = (e: React.PointerEvent, id: string) => {
    if (e.button || (e.pointerType !== "mouse" && !(e.target as Element).closest(".srt-grip"))) return;
    if ((e.target as Element).closest("a, input, select, button:not(.srt-grip)")) return;
    const node = root.current?.querySelector<HTMLElement>(`[data-row="${id}"]`);
    if (!node) return;
    e.preventDefault();
    stop.current();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const before = live.current.join();
    const from = live.current.indexOf(id) * pitch;
    const [x0, y0] = [e.clientX, e.clientY];
    let [x, y] = [0, from];
    let [tx, ty] = [0, from];
    let turn = 0;
    let raf = 0;
    const run = () => {
      const [px, py] = [x, y];
      x += (tx - x) * (calm ? 1 : 0.42);
      y += (ty - y) * (calm ? 1 : 0.42);
      // It hangs from your hand: moving fast makes it swing.
      const want = calm ? 0 : Math.max(-7, Math.min(7, (x - px) * 0.5 + (y - py) * 0.32));
      turn += (want - turn) * 0.16;
      node.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg)`;
      raf = requestAnimationFrame(run);
    };
    const move = (m: PointerEvent) => {
      tx = (m.clientX - x0) * 0.35;
      const top = -pitch * 0.4;
      const end = (n - 1) * pitch + pitch * 0.4;
      ty = Math.max(top, Math.min(end, from + m.clientY - y0));
      place(id, Math.round(ty / pitch));
    };
    const done = () => {
      stop.current();
      setHeld(null);
      node.style.transform = "";
      if (live.current.join() !== before) onChange?.(live.current);
    };
    stop.current = () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", done);
      removeEventListener("pointercancel", done);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", done);
    addEventListener("pointercancel", done);
    setHeld(id);
    raf = requestAnimationFrame(run);
  };

  return (
    <ul ref={root} className={`srt ${className ?? ""}`} aria-label={label} style={{ height: n * pitch - gap, color: ink, ...style }}>
      {items.map((item) => {
        const at = order.indexOf(item.id);
        const on = held === item.id;
        return (
          <li key={item.id} data-row={item.id} data-held={on} className="srt-row" onPointerDown={(e) => grab(e, item.id)} style={{ height: row, ...(on ? null : { transform: `translateY(${at * pitch}px)` }) }}>
            <div className="srt-face" style={{ background: paper, border: `1px solid color-mix(in oklab, ${ink} 10%, ${paper})` }}>
              {numbers ? (
                <span className="srt-num" aria-hidden style={{ color: `color-mix(in oklab, ${ink} 62%, ${paper})` }}>
                  <span style={{ transform: `translateY(${-at * 24}px)` }}>{items.map((_, k) => <i key={k}>{k + 1}</i>)}</span>
                </span>
              ) : null}
              {item.content ?? item.label}
              <button
                type="button"
                className="srt-grip"
                aria-label={`${item.label}, place ${at + 1} of ${n}. Use the arrow keys to move it`}
                onKeyDown={(e) => {
                  const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
                  if (!by) return;
                  e.preventDefault();
                  const to = Math.max(0, Math.min(n - 1, at + by));
                  if (to === at) return;
                  place(item.id, to);
                  setSaid(`${item.label}, now ${to + 1} of ${n}`);
                  onChange?.(live.current);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" opacity=".5" aria-hidden><circle cx="5.500" cy="3.500" r="1.400" /><circle cx="10.500" cy="3.500" r="1.400" /><circle cx="5.500" cy="8" r="1.400" /><circle cx="10.500" cy="8" r="1.400" /><circle cx="5.500" cy="12.500" r="1.400" /><circle cx="10.500" cy="12.500" r="1.400" /></svg>
              </button>
            </div>
          </li>
        );
      })}
      <li role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{said}</li>
      <style href="aceternal-sortable" precedence="default">{CSS}</style>
    </ul>
  );
}
