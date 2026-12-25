"use client";

/**
 * Sankey: where something flows, as ribbons as wide as their amount. Point at a part and only its ribbons stay.
 *
 * The idea comes from Token Flow by affectUI. This is an independent version of it.
 */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";

export type FlowNode = { id: string; label: string; /** Column, from 0. */ step: number; color: string };
export type FlowLink = { from: string; to: string; amount: number };
export type SankeyProps = {
  nodes: FlowNode[];
  links: FlowLink[];
  format?: (n: number) => string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.san{box-sizing:border-box;width:100%;color:var(--san-i);background:var(--san-p);font-size:16px;letter-spacing:-.01em}
.san button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.san :focus-visible{outline:3px solid var(--san-i);outline-offset:2px}
.san svg{display:block;width:100%;height:auto;overflow:visible}
.san path{transition:opacity .3s}
.san g[tabindex]{cursor:pointer;outline:none}.san g[tabindex]:focus-visible rect{stroke:var(--san-i);stroke-width:3}
.san text{fill:var(--san-i);font-weight:600;paint-order:stroke;stroke:var(--san-p);stroke-width:4px;stroke-linejoin:round}
.san text tspan+tspan{font-weight:500}
.san clipPath rect{animation:san-in 1.5s cubic-bezier(.5,0,.15,1) both}@keyframes san-in{from{width:0}}
@media (prefers-reduced-motion:reduce){.san,.san *{transition:none!important;animation:none!important}}
`;

export function Sankey({ nodes, links, format = (n) => n.toLocaleString("en"), label = "Flow", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: SankeyProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [small, setSmall] = useState(false);
  const [on, setOn] = useState<string | null>(null);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setSmall(e!.contentRect.width < 560));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  const [W, H] = small ? [360, 460] : [860, 380];
  const { spots, bands } = useMemo(() => {
    const size = (n: string) => Math.max(links.filter((l) => l.from === n).reduce((a, l) => a + l.amount, 0), links.filter((l) => l.to === n).reduce((a, l) => a + l.amount, 0));
    const steps = Math.max(...nodes.map((n) => n.step));
    const cols = Array.from({ length: steps + 1 }, (_, i) => nodes.filter((n) => n.step === i));
    const gap = 26;
    const k = Math.min(...cols.map((c) => (H - gap * (c.length - 1)) / c.reduce((a, n) => a + size(n.id), 0)));
    const spots = new Map<string, FlowNode & { x: number; y: number; h: number; amount: number; o: number; i: number }>();
    cols.forEach((c, s) => {
      let y = (H - c.reduce((a, n) => a + size(n.id) * k, 0) - gap * (c.length - 1)) / 2;
      c.forEach((n) => {
        const h = size(n.id) * k;
        spots.set(n.id, { ...n, x: (s / steps) * (W - 14), y, h, amount: size(n.id), o: 0, i: 0 });
        y += h + gap;
      });
    });
    const bands = [...links].sort((a, b) => spots.get(a.to)!.y - spots.get(b.to)!.y).map((l) => {
      const [a, b] = [spots.get(l.from)!, spots.get(l.to)!];
      const h = l.amount * k;
      const [y0, y1] = [a.y + a.o, b.y + b.i];
      a.o += h;
      b.i += h;
      const [x0, x1] = [a.x + 14, b.x];
      const m = (x0 + x1) / 2;
      return { ...l, color: a.color, d: `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}V${y1 + h}C${m} ${y1 + h} ${m} ${y0 + h} ${x0} ${y0 + h}Z` };
    });
    return { spots, bands, steps };
  }, [nodes, links, W, H]);
  const last = Math.max(...nodes.map((n) => n.step));
  return (
    <div ref={box} className={`san${className ? ` ${className}` : ""}`} style={{ "--san-i": ink, "--san-p": paper, "--san-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-sankey" precedence="default">{CSS}</style>
      <svg viewBox={`0 -4 ${W} ${H + 8}`} role="group" aria-label={label}>
        <clipPath id={id}><rect x="0" y="-10" width={W} height={H + 20} /></clipPath>
        <g clipPath={`url(#${id})`}>{bands.map((b) => <path key={b.from + b.to} d={b.d} fill={b.color} opacity={on ? (b.from === on || b.to === on ? 0.55 : 0.07) : 0.34} />)}</g>
        {[...spots.values()].map((n) => (
          <g key={n.id} tabIndex={0} role="img" aria-label={`${n.label}, ${format(n.amount)}`} onPointerEnter={() => setOn(n.id)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(n.id)} onBlur={() => setOn(null)}>
            <rect x={n.x - 6} y={n.y} width="26" height={Math.max(4, n.h)} fill="transparent" />
            <rect x={n.x} y={n.y} width="14" height={Math.max(4, n.h)} rx="4" fill={n.color} />
            <text x={n.step === last ? n.x - 9 : n.x + 23} y={n.y + n.h / 2 + 5} textAnchor={n.step === last ? "end" : "start"} fontSize={small ? 14 : 15}><tspan>{n.label}</tspan>{small ? null : <tspan dx="7">{format(n.amount)}</tspan>}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
