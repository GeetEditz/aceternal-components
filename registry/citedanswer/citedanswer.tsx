"use client";

/**
 * CitedAnswer: an answer wired to where it comes from. Point at a number and a line runs from the sentence to its source.
 *
 * The idea comes from Cited Answer by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

export type Cite = { id: string; title: string; from: string; quote: string };
export type CitedAnswerProps = {
  /** Sentences, each with the ids of its sources. */
  answer: { text: string; cites?: string[] }[];
  sources: Cite[];
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.cit{box-sizing:border-box;width:100%;color:var(--cit-i);background:var(--cit-p);font-size:16px;letter-spacing:-.01em}
.cit button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.cit :focus-visible{outline:3px solid var(--cit-i);outline-offset:2px}
.cit{position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:28px clamp(28px,7vw,90px);align-items:start}
.cit-text{margin:0;font-size:20px;line-height:1.55;letter-spacing:-.018em}
.cit-text>span{transition:opacity .25s}
.cit[data-on] .cit-text>span:not([data-lit]){opacity:.38}
.cit-text button{all:unset;display:inline-grid;place-items:center;min-width:26px;height:26px;margin:0 2px 0 5px;border-radius:13px;font-size:15px;font-weight:650;cursor:pointer;vertical-align:1px;background:color-mix(in srgb,var(--cit-i) 9%,transparent);position:relative;transition:background-color .2s,color .2s}
.cit-text button::after{content:"";position:absolute;inset:-9px -4px}
.cit-text button[aria-pressed=true]{background:var(--cit-a);color:#fff}
.cit-text button:focus-visible{outline:3px solid var(--cit-i);outline-offset:2px}
.cit ol{margin:0;padding:0;list-style:none;display:grid;gap:8px}
.cit li button{all:unset;box-sizing:border-box;width:100%;padding:14px 18px;border-radius:16px;cursor:pointer;background:color-mix(in srgb,var(--cit-i) 5%,transparent);transition:background-color .25s,color .25s}
.cit li button[aria-expanded=true]{background:var(--cit-a);color:#fff}.cit li button:focus-visible{outline:3px solid var(--cit-i);outline-offset:2px}
.cit li b{display:block;font-weight:650}.cit li small{font-size:15px}
.cit li span{display:grid;grid-template-rows:0fr;transition:grid-template-rows .4s cubic-bezier(.3,1.1,.3,1)}.cit li span>q{overflow:hidden;min-height:0;line-height:1.4;quotes:none}.cit li q::before{content:"";display:block;height:8px}
.cit li button[aria-expanded=true] span{grid-template-rows:1fr}
.cit>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.cit path{fill:none;stroke:var(--cit-a);stroke-width:3;stroke-linecap:round}
@media (prefers-reduced-motion:reduce){.cit,.cit *{transition:none!important;animation:none!important}}
`;

export function CitedAnswer({ answer, sources, label = "Answer with sources", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: CitedAnswerProps) {
  const [on, setOn] = useState<{ id: string; mark: string | null; stay?: boolean } | null>(null);
  const root = useRef<HTMLElement>(null);
  const line = useRef<SVGPathElement>(null);
  const spots = answer.flatMap((s, i) => (s.cites ?? []).map((c) => ({ key: `${i}-${c}`, id: c })));
  useEffect(() => {
    const p = line.current!;
    if (!on) return void (p.style.opacity = "0");
    const key = on.mark ?? spots.find((s) => s.id === on.id)?.key;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let frame = 0;
    // The source opens while the line runs, so its end is measured on every frame.
    const tick = (t: number) => {
      const el = root.current!;
      const [r, a, b] = [el, el.querySelector(`[data-mark="${key}"]`), el.querySelector(`[data-source="${on.id}"]`)].map((q) => q?.getBoundingClientRect());
      if (!r || !a || !b) return;
      const u = calm ? 1 : Math.max(0, Math.min(1, (t - t0) / 450));
      const beside = b.left > a.right;
      const [x0, y0] = beside ? [a.right - r.left + 3, a.top + a.height / 2 - r.top] : [a.left + a.width / 2 - r.left, a.bottom - r.top + 3];
      const [x1, y1] = beside ? [b.left - r.left - 4, b.top + 27 - r.top] : [b.left + 26 - r.left, b.top - r.top - 4];
      p.setAttribute("d", beside ? `M${x0} ${y0}C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}` : `M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`);
      p.style.opacity = "1";
      p.style.strokeDashoffset = String((1 - u) ** 3);
      if (u < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on?.id, on?.mark]);
  const over = (id: string, mark: string | null) => ({
    onPointerEnter: (e: PointerEvent) => e.pointerType !== "touch" && !on?.stay && setOn({ id, mark }),
    onPointerLeave: (e: PointerEvent) => e.pointerType !== "touch" && !on?.stay && setOn(null),
    onClick: () => setOn(on?.stay && on.id === id && on.mark === mark ? null : { id, mark, stay: true }),
  });
  return (
    <section ref={root} aria-label={label} data-on={on ? "" : undefined} onKeyDown={(e) => e.key === "Escape" && setOn(null)} className={`cit${className ? ` ${className}` : ""}`} style={{ "--cit-i": ink, "--cit-p": paper, "--cit-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-citedanswer" precedence="default">{CSS}</style>
      <p className="cit-text">{answer.map((s, i) => <span key={i} data-lit={(on && (on.mark ? on.mark.startsWith(`${i}-`) : s.cites?.includes(on.id))) || undefined}>{s.text}{(s.cites ?? []).map((c) => <button key={c} type="button" data-mark={`${i}-${c}`} aria-pressed={on?.id === c} aria-label={`Source ${sources.findIndex((q) => q.id === c) + 1}`} {...over(c, `${i}-${c}`)}>{sources.findIndex((q) => q.id === c) + 1}</button>)} </span>)}</p>
      <ol>{sources.map((s, i) => <li key={s.id}><button type="button" data-source={s.id} aria-expanded={on?.id === s.id} {...over(s.id, null)}><b>{i + 1}. {s.title}</b><small>{s.from}</small><span><q>{s.quote}</q></span></button></li>)}</ol>
      <svg aria-hidden="true"><path ref={line} pathLength={1} strokeDasharray="1 1" style={{ opacity: 0 }} /></svg>
    </section>
  );
}
