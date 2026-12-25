"use client";

/**
 * Treemap: things as tiles as large as they are. Change the amounts and every tile moves to its new place. Press a group to go into it.
 *
 * The idea comes from Context Map and Repo Map by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type Tile = { id: string; label: string; size: number; color?: string; children?: Tile[] };
export type TreemapProps = {
  tiles: Tile[];
  format?: (n: number) => string;
  /** Width divided by height. */
  ratio?: number;
  backText?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.tre{box-sizing:border-box;width:100%;color:var(--tre-i);background:var(--tre-p);font-size:16px;letter-spacing:-.01em}
.tre button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.tre :focus-visible{outline:3px solid var(--tre-i);outline-offset:2px}
.tre-top{display:flex;align-items:center;gap:10px;min-height:48px;margin:0;font-weight:600}
.tre-top button{border:0;height:44px;padding:0 16px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;background:color-mix(in srgb,var(--tre-i) 8%,transparent)}
.tre-top span{margin-left:auto;font-weight:500;font-variant-numeric:tabular-nums}
.tre-all{position:relative;margin:0 -3px}
.tre-all button{all:unset;box-sizing:border-box;position:absolute;padding:3px;transition:all .65s cubic-bezier(.3,1.08,.3,1);animation:tre-in .4s cubic-bezier(.3,1.2,.4,1) both}
.tre-all button[data-more]{cursor:pointer}
.tre-all button>i{display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box;height:100%;padding:11px 13px;border-radius:12px;overflow:hidden;font-style:normal;font-weight:600;color:#fff;transition:filter .2s;container-type:size}
.tre-all button[data-more]:hover>i{filter:brightness(1.12)}
.tre-all i b{font-weight:600;line-height:1.15;overflow:hidden;text-overflow:ellipsis}.tre-all i em{font-style:normal;font-weight:500;font-size:15px}
@container (max-height:40px) or (max-width:56px){.tre-all i em{display:none}}
@keyframes tre-in{from{opacity:0;scale:.9}}
@media (prefers-reduced-motion:reduce){.tre,.tre *{transition:none!important;animation:none!important}}
`;

type Box = { x: number; y: number; w: number; h: number };
/** Rows that keep every tile as close to a square as they can. */
function squares(sizes: number[], all: Box): Box[] {
  const total = sizes.reduce((a, b) => a + b, 0) || 1;
  const area = sizes.map((s) => (s / total) * all.w * all.h);
  const out: Box[] = [];
  let { x, y, w, h } = all;
  let i = 0;
  while (i < area.length) {
    const side = Math.min(w, h);
    const worst = (row: number[]) => {
      const s = row.reduce((a, b) => a + b, 0);
      return Math.max(...row.map((r) => Math.max((side * side * r) / (s * s), (s * s) / (side * side * r))));
    };
    const row = [area[i]!];
    while (i + row.length < area.length && worst([...row, area[i + row.length]!]) <= worst(row)) row.push(area[i + row.length]!);
    const s = row.reduce((a, b) => a + b, 0);
    const thick = s / side;
    let at = 0;
    row.forEach((r) => {
      const l = r / thick;
      out.push(w >= h ? { x, y: y + at, w: thick, h: l } : { x: x + at, y, w: l, h: thick });
      at += l;
    });
    if (w >= h) [x, w] = [x + thick, w - thick];
    else [y, h] = [y + thick, h - thick];
    i += row.length;
  }
  return out;
}
export function Treemap({ tiles, format = (n) => n.toLocaleString("en"), ratio = 1.8, backText = "Back", label = "Sizes", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: TreemapProps) {
  const [path, setPath] = useState<string | null>(null);
  const [tall, setTall] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setTall(e!.contentRect.width < 520));
    o.observe(root.current!);
    return () => o.disconnect();
  }, []);
  const inside = tiles.find((t) => t.id === path);
  const show = [...(inside?.children ?? tiles)].sort((a, b) => b.size - a.size);
  const r = tall ? 0.85 : ratio;
  const boxes = squares(show.map((t) => t.size), { x: 0, y: 0, w: 100 * r, h: 100 });
  return (
    <section ref={root} aria-label={label} className={`tre${className ? ` ${className}` : ""}`} style={{ "--tre-i": ink, "--tre-p": paper, "--tre-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-treemap" precedence="default">{CSS}</style>
      <p className="tre-top">{inside ? <button type="button" onClick={() => setPath(null)}>{backText}</button> : null}{inside?.label ?? label}<span>{format(show.reduce((a, t) => a + t.size, 0))}</span></p>
      <div className="tre-all" style={{ aspectRatio: r }}>
        {show.map((t, i) => {
          const b = boxes[i]!;
          const base = t.color ?? inside?.color ?? accent;
          return (
            <button key={t.id} type="button" data-more={t.children ? "" : undefined} tabIndex={t.children ? 0 : -1} aria-label={`${t.label}, ${format(t.size)}`} onClick={() => t.children && setPath(t.id)} style={{ left: `${b.x / r}%`, top: `${b.y}%`, width: `${b.w / r}%`, height: `${b.h}%`, animationDelay: `${i * 25}ms` }}>
              <i style={{ background: inside ? `color-mix(in srgb, ${base} ${100 - i * 5}%, #000)` : base }}><b>{t.label}</b><em>{format(t.size)}</em></i>
            </button>
          );
        })}
      </div>
    </section>
  );
}
