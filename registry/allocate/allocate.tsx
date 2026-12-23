"use client";

/*
  Allocate: divide an amount by pulling the borders. The parts always add up, and when one has no room left it
  pushes the next one along. Self-contained: React only.
*/

import { useRef, useState, type CSSProperties } from "react";

export type AllocatePart = { id: string; label: string; share: number; color: string; ink?: string };

export type AllocateProps = {
  /** The shares are percentages and add up to 100. */
  parts: AllocatePart[];
  /** The amount that is divided. */
  total: number;
  label?: string;
  format?: (amount: number) => string;
  /** Smallest share of a part, in percent. */
  min?: number;
  onChange?: (shares: Record<string, number>) => void;
  evenLabel?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.15,.3,1)";
const CSS = `
.alc{width:100%;font-variant-numeric:tabular-nums}
.alc-bar{position:relative;display:flex;gap:5px;height:168px;touch-action:none;user-select:none}
.alc-part{position:relative;container-type:inline-size;min-width:0;overflow:hidden;border-radius:18px;transition:flex-grow .55s ${EASE},border-radius .3s}
.alc[data-held=true] .alc-part{transition:none}
.alc-share{position:absolute;left:min(16px,12cqw);top:12px;font-size:clamp(17px,34cqw,56px);font-weight:600;letter-spacing:-.04em;line-height:1;white-space:nowrap;transition:opacity .2s}
.alc-grip{position:absolute;top:0;bottom:0;width:32px;margin-left:-16px;border:0;padding:0;background:none;cursor:ew-resize;touch-action:none;transition:left .55s ${EASE}}
.alc[data-held=true] .alc-grip{transition:none}
.alc-grip::before{content:"";position:absolute;left:50%;top:50%;width:5px;height:34px;margin:-17px 0 0 -2.5px;border-radius:3px;background:#fff;box-shadow:0 0 0 1px rgb(0 0 0/.14),0 2px 6px rgb(0 0 0/.2);transition:transform .3s cubic-bezier(.2,1.5,.4,1)}
.alc-grip:hover::before{transform:scale(1.25,1.3)}
.alc-grip[data-on=true]::before{transform:scale(1.5,2.6)}
.alc-grip:focus-visible{outline:0}.alc-grip:focus-visible::before{outline:2px solid #111113;outline-offset:3px}
.alc-rows{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:14px 18px;margin:20px 0 0;padding:0;list-style:none}
@media(prefers-reduced-motion:reduce){.alc *,.alc *::before{transition:none!important}}
`;

export function Allocate({ parts, total, label = "Budget", format = (v) => `$${Math.round(v).toLocaleString("en-US")}`, min = 4, onChange, evenLabel = "Divide evenly", className, style }: AllocateProps) {
  const bar = useRef<HTMLDivElement>(null);
  const [shares, setShares] = useState(() => parts.map((p) => p.share));
  const [held, setHeld] = useState(-1);
  const from = useRef({ x: 0, shares });
  const n = parts.length;

  /* Moves border i by `by` percent. Room is taken from the closest neighbour first, then from the ones behind it. */
  const shift = (base: number[], i: number, by: number) => {
    const next = [...base];
    const [grow, first, dir] = by > 0 ? [i, i + 1, 1] : [i + 1, i, -1];
    let need = Math.abs(by);
    for (let k = first; k >= 0 && k < n && need > 0; k += dir) {
      const take = Math.min(need, next[k]! - min);
      next[k] = next[k]! - take;
      next[grow] = next[grow]! + take;
      need -= take;
    }
    return next;
  };
  const say = (next: number[]) => {
    setShares(next);
    onChange?.(Object.fromEntries(parts.map((p, i) => [p.id, next[i]!])));
  };
  const even = () => {
    const base = Math.floor(100 / n);
    say(parts.map((_, i) => base + (i < 100 - base * n ? 1 : 0)));
  };
  let sum = 0;
  return (
    <div className={`alc ${className ?? ""}`} data-held={held >= 0} role="group" aria-label={label} style={style}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
        <span>
          <span style={{ display: "block", fontSize: 15, color: "#5f5f68" }}>{label}</span>
          <strong style={{ fontSize: 34, lineHeight: 1.1, fontWeight: 600, letterSpacing: "-0.04em" }}>{format(total)}</strong>
        </span>
        <button type="button" onClick={even} style={{ height: 40, padding: "0 14px", border: "1px solid #d9d9de", borderRadius: 12, background: "#fff", color: "#111113", font: "inherit", fontSize: 15, cursor: "pointer", whiteSpace: "nowrap" }}>{evenLabel}</button>
      </div>
      <div ref={bar} className="alc-bar">
        {parts.map((p, i) => {
          const s = shares[i]!;
          return (
            <div key={p.id} className="alc-part" style={{ flex: `${s} 1 0`, background: p.color, color: p.ink ?? "#fff" }}>
              {/* The number grows with its part, and leaves when there is no room for it. */}
              <span className="alc-share" style={{ opacity: s < 13 ? 0 : 1 }}>{Math.round(s)}<span style={{ fontSize: "0.5em", letterSpacing: 0, marginLeft: 2 }}>%</span></span>
            </div>
          );
        })}
        {parts.slice(0, -1).map((p, i) => {
          sum += shares[i]!;
          return (
            <button
              key={p.id}
              type="button"
              role="slider"
              className="alc-grip"
              data-on={held === i}
              aria-label={`Border between ${p.label} and ${parts[i + 1]!.label}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(sum)}
              aria-valuetext={`${p.label} ${Math.round(shares[i]!)} percent, ${parts[i + 1]!.label} ${Math.round(shares[i + 1]!)} percent`}
              onPointerDown={(e) => {
                if (e.button) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                from.current = { x: e.clientX, shares };
                setHeld(i);
              }}
              onPointerMove={(e) => {
                if (held !== i || !bar.current) return;
                setShares(shift(from.current.shares, i, ((e.clientX - from.current.x) / (bar.current.clientWidth - (n - 1) * 5)) * 100));
              }}
              onPointerUp={() => {
                if (held !== i) return;
                setHeld(-1);
                // Whole percentages, which still make 100.
                const down = shares.map(Math.floor);
                const rest = 100 - down.reduce((a, b) => a + b, 0);
                [...shares.keys()].sort((a, b) => (shares[b]! % 1) - (shares[a]! % 1)).slice(0, rest).forEach((k) => (down[k] = down[k]! + 1));
                say(down);
              }}
              onPointerCancel={() => setHeld(-1)}
              onKeyDown={(e) => {
                const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 10, PageDown: -10 }[e.key];
                if (!by) return;
                e.preventDefault();
                say(shift(shares, i, by));
              }}
              style={{ left: `calc((100% - ${(n - 1) * 5}px) * ${sum / 100} + ${i * 5 + 2.5}px)` }}
            />
          );
        })}
      </div>
      <ul className="alc-rows">
        {parts.map((p, i) => (
          <li key={p.id}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, color: "#5f5f68" }}><span aria-hidden style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />{p.label}</span>
            <span style={{ display: "block", marginTop: 2, fontSize: 19, fontWeight: 600, letterSpacing: "-0.02em" }}>{format((total * shares[i]!) / 100)}</span>
          </li>
        ))}
      </ul>
      <style href="aceternal-allocate" precedence="default">{CSS}</style>
    </div>
  );
}
