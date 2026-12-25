"use client";

/**
 * SourceLines: what was read out of a text, with a line from every answer to the words it came from. When the text does not say it, it says so.
 *
 * The idea comes from Source Map by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type SourcePart = string | { id: string; text: string };
export type SourceField = { id: string; label: string; /** Leave out when the text does not say it. */ value?: string; color: string };
export type SourceLinesProps = {
  title: string;
  from?: string;
  text: SourcePart[];
  fields: SourceField[];
  missingText?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.sln{box-sizing:border-box;width:100%;color:var(--sln-i);background:var(--sln-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.sln *{box-sizing:border-box}
.sln p,.sln ul,.sln ol{margin:0;padding:0;list-style:none}
:where(.sln) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.sln :focus-visible{outline:3px solid var(--sln-i);outline-offset:2px}
.sln{position:relative;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(56px,11%,120px);align-items:center}
.sln svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}.sln path{fill:none;stroke-width:2.5;transition:opacity .25s,stroke-width .25s;animation:sln-in .7s cubic-bezier(.4,0,.1,1) both}@keyframes sln-in{from{stroke-dashoffset:1}}
.sln-text{padding:22px 24px;border-radius:22px;background:color-mix(in srgb,var(--sln-i) 6%,var(--sln-p));line-height:1.75;white-space:pre-line}.sln-text header{margin-bottom:12px;line-height:1.3}.sln-text header b{display:block;font-size:19px;font-weight:650;letter-spacing:-.025em}
.sln-text mark{color:inherit;font-weight:650;padding:3px 5px;margin:0 -2px;border-radius:7px;transition:background .25s,color .25s;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.sln dl{margin:0;display:grid;gap:6px}
.sln dl div{border-radius:14px;padding:9px 14px;transition:background .2s,opacity .25s;line-height:1.3;cursor:default}.sln dl div[data-on]{background:color-mix(in srgb,var(--sln-i) 6%,var(--sln-p))}
.sln dt{font-size:15px;display:flex;align-items:center;gap:8px}.sln dt i{width:11px;height:11px;border-radius:50%}.sln dd{margin:0;font-weight:650;font-size:18px;letter-spacing:-.02em}.sln dd[data-none]{font-weight:500;font-size:16px;color:color-mix(in srgb,var(--sln-i) 66%,var(--sln-p))}
@media (max-width:680px){.sln{grid-template-columns:1fr;gap:44px}.sln dl{padding-left:22px}}
@media (prefers-reduced-motion:reduce){.sln,.sln *{transition:none!important;animation:none!important}}
`;

export function SourceLines({ title, from, text, fields, missingText = "Not in the text", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: SourceLinesProps) {
  const root = useRef<HTMLElement>(null);
  const [lines, setLines] = useState<Record<string, string>>({});
  const [on, setOn] = useState<string | null>(null);
  useEffect(() => {
    const el = root.current!;
    const measure = () => {
      const home = el.getBoundingClientRect();
      const stacked = el.clientWidth < 680;
      // The lines leave from the edge of the text, level with the word, so they never cross it.
      const edge = el.querySelector(".sln-text")!.getBoundingClientRect();
      const out: Record<string, string> = {};
      fields.forEach((f, i) => {
        const word = [...el.querySelectorAll<HTMLElement>("mark")].find((m) => m.dataset.id === f.id);
        const dot = [...el.querySelectorAll<HTMLElement>("dt i")].find((m) => m.dataset.id === f.id);
        if (!word || !dot || f.value === undefined) return;
        const boxes = word.getClientRects();
        const a = boxes[boxes.length - 1]!;
        const b = dot.getBoundingClientRect();
        const [x1, y1] = [b.left - home.left + (stacked ? 5 : -5), b.top - home.top + 5.5];
        if (stacked) {
          // One above the other: down from the word, then along the left edge, each in a lane of its own.
          const [x0, y0] = [(a.left + a.right) / 2 - home.left, edge.bottom - home.top];
          const lane = 2 + (fields.length - 1 - i) * 6;
          out[f.id] = `M${x0} ${y0}C${x0} ${y0 + 30} ${lane} ${y0 + 4} ${lane} ${y0 + 40}V${y1 - 9}Q${lane} ${y1} ${lane + 9} ${y1}H${x1 - 9}`;
        } else {
          const [x0, y0] = [edge.right - home.left, (a.top + a.bottom) / 2 - home.top];
          const m = Math.max(50, (x1 - x0) / 2);
          out[f.id] = `M${x0} ${y0}C${x0 + m} ${y0} ${x1 - m} ${y1} ${x1} ${y1}`;
        }
      });
      setLines(out);
    };
    const o = new ResizeObserver(measure);
    o.observe(el);
    return () => o.disconnect();
  }, [fields, text]);
  const tone = (id: string) => fields.find((f) => f.id === id)?.color ?? accent;
  return (
    <section ref={root} aria-label={title} className={`sln${className ? ` ${className}` : ""}`} style={{ "--sln-i": ink, "--sln-p": paper, "--sln-a": accent, ...style } as CSSProperties} onPointerLeave={() => setOn(null)}>
      <style href="aceternal-sourcelines" precedence="default">{CSS}</style>
      <div className="sln-text"><header><b>{title}</b>{from}</header>{text.map((p, i) => (typeof p === "string" ? p : <mark key={i} data-id={p.id} onPointerEnter={() => setOn(p.id)} style={{ background: on === p.id ? tone(p.id) : `color-mix(in srgb, ${tone(p.id)} 17%, transparent)`, color: on === p.id ? "#fff" : undefined }}>{p.text}</mark>))}</div>
      <dl>{fields.map((f) => <div key={f.id} tabIndex={0} data-on={on === f.id ? "" : undefined} onPointerEnter={() => setOn(f.id)} onFocus={() => setOn(f.id)} onBlur={() => setOn(null)} style={{ opacity: on && on !== f.id ? 0.5 : 1 }}><dt><i data-id={f.id} style={f.value === undefined ? { boxShadow: `inset 0 0 0 2.5px ${f.color}` } : { background: f.color }} />{f.label}</dt><dd data-none={f.value === undefined ? "" : undefined}>{f.value ?? missingText}</dd></div>)}</dl>
      <svg aria-hidden>{fields.map((f, i) => (lines[f.id] ? <path key={f.id} d={lines[f.id]} pathLength={1} strokeDasharray="1 1" stroke={f.color} style={{ opacity: on && on !== f.id ? 0.12 : 1, strokeWidth: on === f.id ? 4 : undefined, animationDelay: `${i * 110}ms` }} /> : null))}</svg>
    </section>
  );
}
