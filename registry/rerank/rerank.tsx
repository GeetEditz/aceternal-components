"use client";

/**
 * Rerank: what a search found, and the same list after a second, closer look. Rows change places and a line shows what is used for the answer.
 *
 * The idea comes from Rerank List by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type Ranked = { id: string; title: string; text: string; color: string; /** 0 to 1: how alike the words are, and how well it answers. */ alike: number; answers: number };
export type RerankProps = {
  question: string;
  items: Ranked[];
  /** How many are used. */
  defaultKeep?: number;
  words?: { before: string; after: string; line: string };
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rrk{box-sizing:border-box;width:100%;color:var(--rrk-i);background:var(--rrk-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.rrk *{box-sizing:border-box}
.rrk p,.rrk ul,.rrk ol{margin:0;padding:0;list-style:none}
:where(.rrk) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.rrk :focus-visible{outline:3px solid var(--rrk-i);outline-offset:2px}
.rrk-top{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;margin-bottom:18px}.rrk-top p{font-size:clamp(20px,3.4vw,26px);font-weight:650;letter-spacing:-.035em;line-height:1.15}
.rrk-tabs{display:flex;border-radius:22px;background:color-mix(in srgb,var(--rrk-i) 6%,var(--rrk-p))}
.rrk-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--rrk-i) 8%,transparent)}
.rrk-tabs .rrk-btn{background:none}.rrk-tabs .rrk-btn[aria-pressed=true]{background:var(--rrk-i);color:var(--rrk-p)}
.rrk-all{position:relative}
.rrk-all li{position:absolute;left:0;right:0;top:0;height:72px;display:flex;align-items:center;gap:15px;padding:0 16px;border-radius:18px;background:color-mix(in srgb,var(--rrk-i) 6%,var(--rrk-p));transition:transform .75s cubic-bezier(.35,1.18,.35,1),opacity .4s}
.rrk-all li>b{width:22px;font-size:21px;font-weight:650;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.rrk-all li>div{min-width:0;flex:1;line-height:1.3}.rrk-all li>div b{display:block;font-weight:650}.rrk-all li>div *{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rrk-all li>div span{display:block;font-size:15px}
.rrk-all em{font-style:normal;font-weight:650;width:34px;text-align:right;font-variant-numeric:tabular-nums}
.rrk-meter{flex:none;width:clamp(48px,14vw,130px);height:12px;border-radius:6px;background:color-mix(in srgb,var(--rrk-i) 10%,transparent);overflow:hidden}.rrk-meter i{display:block;height:100%;border-radius:6px;transition:width .7s cubic-bezier(.3,1.1,.3,1)}
.rrk-cut{position:absolute;left:0;right:0;top:0;height:44px;display:flex;align-items:center;gap:12px;font-weight:650;transition:transform .5s cubic-bezier(.3,1.3,.4,1);touch-action:none;cursor:ns-resize;user-select:none;-webkit-user-select:none;border-radius:12px}.rrk-cut::before,.rrk-cut::after{content:"";flex:1;height:3px;border-radius:2px;background:var(--rrk-a)}.rrk-cut span{padding:5px 14px;border-radius:16px;background:var(--rrk-a);color:#fff}
@media (max-width:520px){.rrk-all li{gap:10px;padding:0 12px}.rrk-all em{display:none}}
@media (prefers-reduced-motion:reduce){.rrk,.rrk *{transition:none!important;animation:none!important}}
`;

export function Rerank({ question, items, defaultKeep = 3, words = { before: "First search", after: "Closer look", line: "Used for the answer" }, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: RerankProps) {
  const [close, setClose] = useState(false);
  const [keep, setKeep] = useState(defaultKeep);
  const list = useRef<HTMLUListElement>(null);
  const root = useRef<HTMLElement>(null);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (touched) return;
    let t: ReturnType<typeof setTimeout>;
    const eye = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (e!.isIntersecting) t = setTimeout(() => setClose(true), 1500);
    }, { threshold: 0.4 });
    eye.observe(root.current!);
    return () => { eye.disconnect(); clearTimeout(t); };
  }, [touched]);
  const by = (k: "alike" | "answers") => [...items].sort((a, b) => b[k] - a[k]).map((i) => i.id);
  const order = by(close ? "answers" : "alike");
  const PITCH = 78;
  const top = (i: number) => i * PITCH + (i >= keep ? 44 : 0);
  const place = (n: number) => { setKeep(Math.min(items.length - 1, Math.max(1, n))); setTouched(true); };
  const press = (v: boolean) => { setClose(v); setTouched(true); };
  return (
    <section ref={root} aria-label={question} className={`rrk${className ? ` ${className}` : ""}`} style={{ "--rrk-i": ink, "--rrk-p": paper, "--rrk-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-rerank" precedence="default">{CSS}</style>
      <div className="rrk-top"><p>{question}</p><div className="rrk-tabs"><button type="button" className="rrk-btn" aria-pressed={!close} onClick={() => press(false)}>{words.before}</button><button type="button" className="rrk-btn" aria-pressed={close} onClick={() => press(true)}>{words.after}</button></div></div>
      <ul ref={list} className="rrk-all" style={{ height: items.length * PITCH + 44 }}>
        {items.map((q) => {
          const i = order.indexOf(q.id);
          const s = close ? q.answers : q.alike;
          return <li key={q.id} aria-label={`${i + 1}. ${q.title}`} style={{ transform: `translateY(${top(i)}px)`, opacity: i < keep ? 1 : 0.5, transitionDelay: `${i * 35}ms` }}><b>{i + 1}</b><div><b>{q.title}</b><span>{q.text}</span></div><span className="rrk-meter"><i style={{ width: `${s * 100}%`, background: q.color }} /></span><em>{Math.round(s * 100)}</em></li>;
        })}
        <li role="slider" className="rrk-cut" tabIndex={0} aria-label={words.line} aria-valuemin={1} aria-valuemax={items.length - 1} aria-valuenow={keep} style={{ height: 44, padding: 0, background: "none", transform: `translateY(${keep * PITCH - 3}px)` }}
          onKeyDown={(e) => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); place(keep + d); } }}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) place(Math.round((e.clientY - list.current!.getBoundingClientRect().top - 22) / PITCH)); }}><span>{words.line}</span></li>
      </ul>
    </section>
  );
}
