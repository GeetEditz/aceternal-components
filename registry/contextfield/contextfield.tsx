"use client";

/**
 * ContextField: what fills a limited space, as a field of cells. Point at a part to find its cells,
 * take one out or squeeze it, and the cells close up behind it.
 *
 * The idea comes from Context Window by affectUI. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type FieldPart = {
  id: string;
  label: string;
  amount: number;
  color: string;
  /** Shows a button to take it out. */
  removable?: boolean;
  /** Shows a button that squeezes it to this amount. */
  squeezeTo?: number;
};
export type ContextFieldProps = {
  parts: FieldPart[];
  /** How much fits. */
  total: number;
  /** What is counted. */
  unit?: string;
  /** Number of cells. */
  cells?: number;
  onChange?: (parts: FieldPart[]) => void;
  squeezeText?: string;
  removeText?: string;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.cfd{box-sizing:border-box;width:100%;max-width:460px;color:var(--cfd-i);background:var(--cfd-p)}
.cfd-top{display:flex;align-items:baseline;gap:10px;margin:0 0 16px;font-size:16px}
.cfd-top b{font-size:52px;line-height:1;font-weight:650;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.cfd-top span:last-child{margin-left:auto;font-weight:600;font-variant-numeric:tabular-nums}
.cfd-all{display:grid;grid-template-columns:repeat(var(--cfd-n),1fr);gap:3px}
.cfd-all i{aspect-ratio:1;border-radius:26%;background:color-mix(in srgb,var(--cfd-i) 10%,transparent);transition:background-color .3s,opacity .25s,scale .45s cubic-bezier(.3,1.7,.5,1);transition-delay:var(--cfd-d,0ms)}
.cfd-all[data-only] i{opacity:.22;transition-delay:0ms}
.cfd-all[data-only] i[data-lit]{opacity:1;scale:1.12}
.cfd-all i[data-busy]{animation:cfd-b .5s ease-in-out infinite alternate;animation-delay:var(--cfd-w)}
@keyframes cfd-b{to{scale:.45}}
.cfd ul{margin:14px 0 0;padding:0;list-style:none}
.cfd li{min-height:52px;display:flex;align-items:center;gap:12px;border-top:1px solid color-mix(in srgb,var(--cfd-i) 11%,transparent);font-size:17px;font-weight:550;letter-spacing:-.012em}
.cfd li:first-child{border-top:0}
.cfd li::before{content:"";flex:none;width:14px;height:14px;border-radius:26%;background:var(--cfd-c)}
.cfd li output{margin-left:auto;font-weight:500;font-variant-numeric:tabular-nums}
.cfd li button{all:unset;box-sizing:border-box;min-height:44px;padding:0 12px;border-radius:22px;font-size:15px;font-weight:600;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .2s}
.cfd li button:hover{background:color-mix(in srgb,var(--cfd-i) 9%,transparent)}
.cfd li button:focus-visible{outline:3px solid var(--cfd-i);outline-offset:-3px}
.cfd li button+output{margin-left:0}
.cfd li button{margin-left:auto}
.cfd li button~button{margin-left:0}
@media (prefers-reduced-motion:reduce){.cfd *{transition:none!important;animation:none!important}}
`;

/** About three times as wide as tall, and with full rows if it can be done. */
const columns = (n: number) => {
  const best = Math.sqrt(n * 2.7);
  const fit = Array.from({ length: n }, (_, i) => i + 1).filter((c) => n % c === 0 && c > best * 0.7 && c < best * 1.4);
  return fit.sort((a, b) => Math.abs(a - best) - Math.abs(b - best))[0] ?? Math.round(best);
};
const short = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n < 99950 ? 1 : 0).replace(/\.0$/, "")}k` : String(Math.round(n)));

export function ContextField({ parts, total, unit = "tokens", cells = 216, onChange, squeezeText = "Squeeze", removeText = "Take out", label = "Context", ink = "#111113", paper = "#ffffff", className, style }: ContextFieldProps) {
  const [only, setOnly] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const sum = parts.reduce((n, p) => n + p.amount, 0);
  const number = useRef<HTMLElement>(null);
  const shown = useRef(sum);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Every part gets at least one cell, and together they never say more than there is.
  const owner = useMemo(() => {
    const out: (FieldPart | null)[] = [];
    let run = 0;
    parts.forEach((p) => {
      run += p.amount;
      const to = Math.min(cells, Math.max(p.amount > 0 ? out.length + 1 : 0, Math.round((run / total) * cells)));
      while (out.length < to) out.push(p);
    });
    while (out.length < cells) out.push(null);
    return out;
  }, [parts, total, cells]);

  useEffect(() => {
    const el = number.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = sum;
      el.textContent = short(sum);
      return;
    }
    const from = shown.current;
    const t0 = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const u = Math.min(1, Math.max(0, (t - t0) / 700));
      shown.current = from + (sum - from) * (1 - (1 - u) ** 4);
      el.textContent = short(shown.current);
      if (u < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [sum]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const squeeze = (p: FieldPart) => {
    setBusy(p.id);
    setOnly(null);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => {
      setBusy(null);
      onChange?.(parts.map((q) => (q.id === p.id ? { ...q, amount: q.squeezeTo!, squeezeTo: undefined } : q)));
    }, calm ? 0 : 1300);
  };

  return (
    <section aria-label={label} className={`cfd${className ? ` ${className}` : ""}`} style={{ "--cfd-i": ink, "--cfd-p": paper, "--cfd-n": columns(cells), ...style } as CSSProperties} onPointerLeave={() => setOnly(null)}>
      <style href="aceternal-contextfield" precedence="default">{CSS}</style>
      <p className="cfd-top"><b ref={number}>{short(sum)}</b><span>of {short(total)} {unit}</span><span>{Math.round((sum / total) * 100)}%</span></p>
      <div className="cfd-all" data-only={only ?? undefined} aria-hidden="true" onPointerMove={(e) => {
        if (e.pointerType === "touch" || busy) return;
        const i = Array.prototype.indexOf.call(e.currentTarget.children, e.target);
        if (i >= 0) setOnly(owner[i]?.id ?? null);
      }}>
        {owner.map((p, i) => <i key={i} data-lit={(only && p?.id === only) || undefined} data-busy={(busy && p?.id === busy) || undefined} style={{ background: p?.color, "--cfd-d": `${(i / cells) * 260}ms`, "--cfd-w": `${-((i * 7) % 10) * 0.1}s` } as CSSProperties} />)}
      </div>
      <ul>
        {parts.map((p) => (
          <li key={p.id} style={{ "--cfd-c": p.color } as CSSProperties} onPointerEnter={(e) => e.pointerType !== "touch" && !busy && setOnly(p.id)} onFocus={() => !busy && setOnly(p.id)} onBlur={() => setOnly(null)}>
            <span>{p.label}</span>
            {p.squeezeTo !== undefined && p.squeezeTo < p.amount ? <button type="button" disabled={!!busy} aria-label={`${squeezeText}: ${p.label}`} onClick={() => squeeze(p)}>{squeezeText}</button> : null}
            {p.removable ? <button type="button" disabled={!!busy} aria-label={`${removeText}: ${p.label}`} onClick={() => { setOnly(null); onChange?.(parts.filter((q) => q.id !== p.id)); }}>{removeText}</button> : null}
            <output>{short(p.amount)}</output>
          </li>
        ))}
      </ul>
    </section>
  );
}
