"use client";

/**
 * SwipeRow: a list whose rows slide open to show what you can do with them. Pull all the way and it is done.
 *
 * The idea comes from the inbox of Mail on the iPhone. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type ReactNode } from "react";

export type SwipeAction = { id: string; label: string; color: string; icon?: ReactNode; /** The row leaves the list. */ removes?: boolean };
export type SwipeItem = { id: string; content: ReactNode; /** For screen readers. */ name: string };

export type SwipeRowProps = {
  items: SwipeItem[];
  /** Behind the right edge. The last one also happens when the row is pulled all the way. */
  actions: SwipeAction[];
  /** Behind the left edge. */
  lead?: SwipeAction;
  onAction: (item: string, action: string) => void;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.swp{box-sizing:border-box;width:100%;color:var(--swp-i);background:var(--swp-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.swp *{box-sizing:border-box}
.swp p,.swp ul,.swp ol{margin:0;padding:0;list-style:none}
:where(.swp) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.swp :focus-visible{outline:3px solid var(--swp-i);outline-offset:2px}
.swp-list{overflow:hidden}
.swp-slot{display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s cubic-bezier(.3,.9,.3,1)}.swp-slot[data-gone]{grid-template-rows:0fr}
.swp-slot>div{position:relative;overflow:hidden;min-height:0;border-bottom:1px solid color-mix(in srgb,var(--swp-i) 12%,transparent)}.swp-slot:last-child>div{border-bottom:0}.swp-slot[data-gone]>div{border-color:transparent}
.swp-face{position:relative;z-index:1;background:var(--swp-p);touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;transition:transform .42s cubic-bezier(.25,1.25,.4,1);outline-offset:-3px!important}
.swp-slot[data-drag] .swp-face{transition:none;cursor:grabbing}
.swp-back{position:absolute;top:0;bottom:0;display:flex;overflow:hidden;transition:width .42s cubic-bezier(.25,1.25,.4,1)}.swp-slot[data-drag] .swp-back{transition:none}
.swp-back button{flex:1 1 0;min-width:0;border:0;border-radius:0;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:15px;font-weight:600;cursor:pointer;overflow:hidden;white-space:nowrap;transition:flex-grow .28s cubic-bezier(.3,.9,.3,1);outline-offset:-5px!important}
.swp-back[data-full] button{flex-grow:0}.swp-back[data-full] button[data-main]{flex-grow:1}
.swp-back span{display:grid;place-items:center;width:84px;flex:none;gap:5px;transition:transform .28s cubic-bezier(.3,1.5,.4,1)}.swp-back[data-full] button[data-main] span{transform:scale(1.16)}
@media (prefers-reduced-motion:reduce){.swp,.swp *{transition:none!important;animation:none!important}}
`;

const WIDE = 84;
function Row({ item, actions, lead, onAction, open, setOpen }: { item: SwipeItem; actions: SwipeAction[]; lead?: SwipeAction; onAction: (a: string) => void; open: boolean; setOpen: (o: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const hand = useRef<{ x: number; from: number; w: number; on: boolean } | null>(null);
  /** The click at the end of a pull is not a press. */
  const moved = useRef(false);
  const [x, setX] = useState<number | null>(null);
  const [gone, setGone] = useState<string | null>(null);
  const main = actions[actions.length - 1]!;
  const rest = open ? -WIDE * actions.length : 0;
  const at = gone ? -2000 : (x ?? rest);
  const w = hand.current?.w ?? 9999;
  const full = x !== null && (x < -w * 0.62 || x > w * 0.4);
  const run = (a: SwipeAction) => {
    setOpen(false);
    setX(null);
    if (!a.removes) return onAction(a.id);
    setGone(a.id);
    setTimeout(() => onAction(a.id), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420);
  };
  const end = () => {
    const h = hand.current;
    hand.current = null;
    if (!h?.on || x === null) return;
    if (x < -h.w * 0.62) return run(main);
    if (lead && x > h.w * 0.4) return run(lead);
    setOpen(x < (open ? -WIDE * actions.length * 0.7 : -WIDE * 0.6));
    setX(null);
  };
  const button = (a: SwipeAction, isMain: boolean) => <button key={a.id} type="button" data-main={isMain ? "" : undefined} tabIndex={open && a !== lead ? 0 : -1} aria-hidden={!open || a === lead || undefined} style={{ background: a.color }} onClick={() => run(a)}><span>{a.icon}{a.label}</span></button>;
  return (
    <div role="listitem" className="swp-slot" data-drag={x !== null ? "" : undefined} data-gone={gone ? "" : undefined}>
      <div ref={box}>
        {lead ? <div className="swp-back" data-full={full && at > 0 ? "" : undefined} style={{ left: 0, width: Math.max(0, at) }}>{button(lead, true)}</div> : null}
        <div className="swp-back" data-full={(full && at < 0) || gone ? "" : undefined} style={{ right: 0, width: gone ? "100%" : Math.max(0, -at) }}>{actions.map((a) => button(a, gone ? a.id === gone : a === main))}</div>
        <div
          className="swp-face" tabIndex={0} role="group" aria-label={item.name} style={{ transform: gone ? "translateX(-100%)" : `translateX(${at}px)` }}
          onPointerDown={(e) => { moved.current = false; if (!e.button) hand.current = { x: e.clientX, from: rest, w: box.current!.clientWidth, on: false }; }}
          onPointerMove={(e) => {
            const h = hand.current;
            if (!h) return;
            const d = e.clientX - h.x;
            if (!h.on) {
              if (Math.abs(d) < 6) return;
              h.on = true;
              moved.current = true;
              h.x = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
              return setX(h.from);
            }
            const to = h.from + d;
            setX(!lead && to > 0 ? to / 5 : Math.max(-h.w, Math.min(h.w, to)));
          }}
          onPointerUp={end} onPointerCancel={() => { hand.current = null; setX(null); }}
          onClick={() => { if (moved.current) moved.current = false; else setOpen(false); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setOpen(true);
            else if (e.key === "ArrowRight" && open) setOpen(false);
            else if (e.key === "ArrowRight" && lead) run(lead);
            else if (e.key === "Escape") setOpen(false);
            else if (e.key === "Delete") run(main);
            else return;
            e.preventDefault();
          }}
        >{item.content}</div>
      </div>
    </div>
  );
}

export function SwipeRow({ items, actions, lead, onAction, label = "Messages", ink = "#111113", paper = "#ffffff", className, style }: SwipeRowProps) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className={`swp${className ? ` ${className}` : ""}`} style={{ "--swp-i": ink, "--swp-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-swiperow" precedence="default">{CSS}</style>
      <div role="list" aria-label={label} className="swp-list">
        {items.map((it) => <Row key={it.id} item={it} actions={actions} lead={lead} onAction={(a) => onAction(it.id, a)} open={open === it.id} setOpen={(o) => setOpen((q) => (o ? it.id : q === it.id ? null : q))} />)}
      </div>
    </div>
  );
}
