"use client";

/**
 * Approvals: things that wait for your yes, as a stack of cards. Decide with a swipe, the buttons or the keys Y and N, and take the last one back.
 *
 * The idea comes from Approval Gates by affectUI. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type Approval = { id: string; who: string; title: string; detail: ReactNode };
export type ApprovalsProps = {
  items: Approval[];
  onDecide?: (id: string, yes: boolean) => void;
  onUndo?: (id: string) => void;
  words?: { yes?: string; no?: string; undo?: string; done?: string };
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.app{box-sizing:border-box;width:100%;color:var(--app-i);background:var(--app-p);font-size:16px;letter-spacing:-.01em}
.app button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.app :focus-visible{outline:3px solid var(--app-i);outline-offset:2px}
.app{max-width:440px;outline:none}
.app-all{position:relative;height:290px;margin-bottom:18px}
.app-one{position:absolute;inset:0;box-sizing:border-box;padding:24px;border-radius:24px;display:flex;flex-direction:column;background:var(--app-c);color:var(--app-t);touch-action:pan-y;cursor:grab;will-change:transform;transition:transform .5s cubic-bezier(.3,1.15,.4,1),opacity .3s,background-color .4s,color .4s;-webkit-user-select:none;user-select:none}
.app-one[data-held]{transition:none;cursor:grabbing}
.app-one h3{margin:8px 0 0;font-size:27px;line-height:1.08;font-weight:650;letter-spacing:-.04em;text-wrap:balance}
.app-one>div{margin-top:auto;font-size:16px;line-height:1.4}
.app-one>b{position:absolute;right:22px;top:20px;font-size:17px;opacity:var(--o,0)}
.app-end{position:absolute;inset:0;display:grid;place-items:center;font-size:20px;font-weight:600}
.app-do{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.app-do button{border:0;height:54px;border-radius:27px;font-weight:650;font-size:17px;cursor:pointer;transition:opacity .2s,scale .3s cubic-bezier(.3,1.6,.5,1)}.app-do button:active{scale:.96}.app-do button:disabled{opacity:.3;cursor:default}
.app-do button:first-child{background:color-mix(in srgb,var(--app-i) 9%,transparent)}.app-do button:nth-child(2){background:var(--app-i);color:var(--app-p)}
.app-undo{all:unset;display:block;margin:8px auto 0;height:44px;padding:0 16px;font-weight:600;cursor:pointer;line-height:44px;border-radius:22px;text-decoration:underline;text-underline-offset:4px}.app-undo[hidden]{display:block;visibility:hidden}
@media (prefers-reduced-motion:reduce){.app,.app *{transition:none!important;animation:none!important}}
`;

export function Approvals({ items, onDecide, onUndo, words, label = "Waiting for your yes", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: ApprovalsProps) {
  const w = { yes: "Yes", no: "No", undo: "Take it back", done: "Nothing is waiting", ...words };
  const [past, setPast] = useState<{ id: string; yes: boolean }[]>([]);
  const [drag, setDrag] = useState<number | null>(null);
  const from = useRef({ x: 0, t: 0 });
  const open = items.filter((i) => !past.some((p) => p.id === i.id));
  const top = open[0];
  const decide = (yes: boolean) => {
    if (!top) return;
    setDrag(null);
    setPast([...past, { id: top.id, yes }]);
    onDecide?.(top.id, yes);
  };
  const undo = () => {
    const l = past.at(-1);
    if (!l) return;
    setPast(past.slice(0, -1));
    onUndo?.(l.id);
  };
  const drop = (e: PointerEvent) => {
    if (drag === null) return;
    const speed = (e.clientX - from.current.x) / Math.max(1, e.timeStamp - from.current.t);
    if (Math.abs(drag) > 110 || (Math.abs(speed) > 0.55 && Math.abs(drag) > 24)) decide(drag > 0);
    else setDrag(null);
  };
  return (
    <section tabIndex={0} aria-label={label} onKeyDown={(e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "y") decide(true);
      if (k === "n") decide(false);
      if (k === "z") undo();
    }} className={`app${className ? ` ${className}` : ""}`} style={{ "--app-i": ink, "--app-p": paper, "--app-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-approvals" precedence="default">{CSS}</style>
      <div className="app-all">
        <p className="app-end" style={{ margin: 0, opacity: open.length ? 0 : 1, transition: "opacity .3s .2s" }}>{w.done}</p>
        {[...items].reverse().map((it) => {
          const gone = past.find((p) => p.id === it.id);
          const i = open.indexOf(it);
          const x = i === 0 ? drag ?? 0 : 0;
          return (
            <article key={it.id} className="app-one" inert={i !== 0} aria-hidden={i !== 0} data-held={(i === 0 && drag !== null) || undefined} style={{ "--app-c": i === 0 || gone ? accent : `color-mix(in srgb, ${accent} ${i === 1 ? 42 : 18}%, ${paper})`, "--app-t": i === 0 || gone ? "#fff" : "transparent", "--o": Math.min(1, Math.abs(x) / 90), transform: gone ? `translateX(${gone.yes ? 130 : -130}%) rotate(${gone.yes ? 14 : -14}deg)` : `translate(${x}px, ${Math.min(i, 3) * 13}px) scale(${1 - Math.min(i, 3) * 0.055}) rotate(${x * 0.035}deg)`, transformOrigin: "50% 100%", opacity: gone || i > 2 ? 0 : 1 } as CSSProperties}
              onPointerDown={(e) => { if (i || e.button) return; from.current = { x: e.clientX, t: e.timeStamp }; e.currentTarget.setPointerCapture(e.pointerId); setDrag(0); }}
              onPointerMove={(e) => drag !== null && setDrag(e.clientX - from.current.x)}
              onPointerUp={drop}
              onPointerCancel={() => setDrag(null)}
            >
              <span>{it.who}</span><h3>{it.title}</h3><div>{it.detail}</div><b aria-hidden="true">{x > 0 ? w.yes : w.no}</b>
            </article>
          );
        })}
      </div>
      <div className="app-do"><button type="button" disabled={!top} onClick={() => decide(false)}>{w.no}</button><button type="button" disabled={!top} onClick={() => decide(true)}>{w.yes}</button></div>
      <button type="button" className="app-undo" hidden={!past.length} onClick={undo}>{w.undo}</button>
    </section>
  );
}
