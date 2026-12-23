"use client";

/*
  Bento: a feature grid in which one tile is always large. Choose another and it grows where it stands, while the
  others move out of its way and the grid stays a perfect rectangle. Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type BentoItem = {
  id: string;
  title: string;
  /** Shown when the tile is large. */
  text: string;
  /** Fills the tile above the title. Gets to know whether the tile is large. */
  art: (open: boolean) => ReactNode;
  background?: string;
  color?: string;
};

export type BentoProps = {
  /** Six fill three columns exactly. */
  items: BentoItem[];
  defaultOpen?: string;
  onChange?: (id: string) => void;
  /** Height of one row in pixels. */
  row?: number;
  gap?: number;
  radius?: number;
  className?: string;
  style?: CSSProperties;
};

type Place = { c: number; r: number; w: number; h: number };
const EASE = "cubic-bezier(.3,1.12,.3,1)";
const CSS = `
.bnt{position:relative;width:100%;transition:height .5s ${EASE}}
.bnt-tile{position:absolute;overflow:hidden;border:0;padding:0;font:inherit;text-align:left;cursor:pointer;transition:left .62s ${EASE},top .62s ${EASE},width .62s ${EASE},height .62s ${EASE};-webkit-tap-highlight-color:transparent}
.bnt-tile[aria-expanded=true]{cursor:default}
.bnt-tile:focus-visible{outline:2px solid #111113;outline-offset:3px}
.bnt-art{position:absolute;inset:0;transition:transform .6s ${EASE}}
.bnt-tile[aria-expanded=false]:hover .bnt-art{transform:scale(1.035)}
.bnt-words{position:absolute;left:22px;right:22px;bottom:20px}
.bnt-text{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .5s ${EASE},opacity .2s}
.bnt-tile[aria-expanded=true] .bnt-text{grid-template-rows:1fr;opacity:1;transition-delay:.12s,.24s}
.bnt-text>span{overflow:hidden;min-height:0}
.bnt-plus{position:absolute;right:16px;top:16px;width:34px;height:34px;border-radius:17px;display:grid;place-items:center;background:color-mix(in oklab,currentColor 10%,transparent);transition:opacity .25s,transform .5s ${EASE}}
.bnt-tile[aria-expanded=true] .bnt-plus{opacity:0;transform:rotate(135deg) scale(.6)}
@media(prefers-reduced-motion:reduce){.bnt,.bnt *{transition:none!important}}
`;

/* Puts the large tile near its old place, and gives every other tile the free cell that is closest to where it was. */
function arrange(ids: string[], open: string, cols: number, old: Map<string, Place>) {
  const was = old.get(open) ?? { c: 0, r: 0, w: 1, h: 1 };
  const rows = Math.ceil((ids.length + 3) / cols);
  const big = { c: Math.min(cols - 2, was.c), r: Math.min(rows - 2, was.r), w: 2, h: 2 };
  const next = new Map<string, Place>([[open, big]]);
  const free: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (c < big.c || c > big.c + 1 || r < big.r || r > big.r + 1) free.push([c, r]);
  const spare = free.length - (ids.length - 1);
  const rest = ids.filter((i) => i !== open);
  const cells = free.slice(0, free.length - spare);
  // The shortest way for the group: the closest pair goes first.
  const todo = new Set(rest);
  while (todo.size) {
    let best: [string, number, number] = ["", 0, Infinity];
    for (const id of todo) {
      const p = old.get(id);
      cells.forEach(([c, r], i) => {
        const d = p ? Math.abs(p.c - c) + Math.abs(p.r - r) * 1.01 : i + rest.indexOf(id) * 0.01;
        if (d < best[2]) best = [id, i, d];
      });
    }
    const [c, r] = cells.splice(best[1], 1)[0]!;
    next.set(best[0], { c, r, w: 1, h: 1 });
    todo.delete(best[0]);
  }
  // No holes: whoever stands before one takes it.
  if (spare) {
    const [c, r] = free[free.length - spare]!;
    for (const p of next.values()) if (p.h === 1 && p.r === r && p.c + p.w === c) p.w += spare;
  }
  return { places: next, rows };
}

export function Bento({ items, defaultOpen, onChange, row = 210, gap = 12, radius = 24, className, style }: BentoProps) {
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const ids = items.map((i) => i.id);
  const first = defaultOpen ?? ids[0]!;
  const [cols, setCols] = useState(3);
  const [open, setOpen] = useState(first);
  const [plan, setPlan] = useState(() => arrange(ids, first, 3, new Map()));
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCols(el.clientWidth < 620 ? 2 : 3));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [made, setMade] = useState(3);
  if (made !== cols) {
    setMade(cols);
    setPlan(arrange(ids, open, cols, new Map()));
  }
  const choose = (next: string) => {
    if (next === open) return;
    setPlan(arrange(ids, next, cols, plan.places));
    setOpen(next);
    onChange?.(next);
  };
  const unit = `((100% - ${(cols - 1) * gap}px) / ${cols})`;
  return (
    <div ref={root} className={`bnt ${className ?? ""}`} style={{ height: plan.rows * row + (plan.rows - 1) * gap, ...style }}>
      {items.map((item) => {
        const p = plan.places.get(item.id)!;
        const on = item.id === open;
        return (
          <button
            key={item.id}
            type="button"
            className="bnt-tile"
            aria-expanded={on}
            aria-describedby={on ? `${id}-${item.id}` : undefined}
            onClick={() => choose(item.id)}
            style={{ left: `calc(${unit} * ${p.c} + ${p.c * gap}px)`, top: p.r * (row + gap), width: `calc(${unit} * ${p.w} + ${(p.w - 1) * gap}px)`, height: p.h * row + (p.h - 1) * gap, borderRadius: radius, background: item.background ?? "#ffffff", color: item.color ?? "#111113" }}
          >
            <span className="bnt-art" aria-hidden>{item.art(on)}</span>
            <span className="bnt-words">
              <span style={{ display: "block", fontSize: 19, fontWeight: 600, letterSpacing: "-0.02em" }}>{item.title}</span>
              <span className="bnt-text" id={`${id}-${item.id}`}>
                <span><span style={{ display: "block", maxWidth: 400, paddingTop: 6, fontSize: 16, lineHeight: 1.45 }}>{item.text}</span></span>
              </span>
            </span>
            <span className="bnt-plus" aria-hidden><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round"><path d="M2 7h10M7 2v10" /></svg></span>
          </button>
        );
      })}
      <style href="aceternal-bento" precedence="default">{CSS}</style>
    </div>
  );
}
