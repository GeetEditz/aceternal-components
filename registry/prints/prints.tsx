"use client";

/*
  Prints: a stack of photographs fanned out into the dark. Each turn of the wheel deals the front one away and the next
  straightens up out of the fan, into focus. Press it and its story slides in from the side.

  The idea comes from the Labs page of the photographer Daniel Korr. This is an independent version, with no code or
  pictures of theirs. Self-contained: React only.
*/

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type Print = {
  id: string;
  /** The photograph, or anything that fills its box. */
  src: string | ReactNode;
  title: string;
  /** Under the title, such as the kind of work and the year. */
  note?: ReactNode;
  /** Pairs such as camera and place. */
  facts?: [string, string][];
  /** The story. */
  text?: ReactNode;
};

export type PrintsProps = {
  items: Print[];
  /** Which one is in front. Leave it out and the stack remembers. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Whether the stack starts again after the last one, for ever. */
  loop?: boolean;
  /** Whether the wheel deals the prints. Without `loop` the page scrolls on at either end. */
  wheel?: boolean;
  /** The frame around each photograph. */
  frame?: string;
  background?: string;
  ink?: string;
  /** Behind the story, and on it. */
  panel?: string;
  panelInk?: string;
  /** Shown over the stack, such as a header. */
  children?: ReactNode;
  words?: { hint: string; close: string; story: string };
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.pri{position:relative;overflow:hidden;width:100%;height:100%;min-height:420px;background:var(--pri-b);color:var(--pri-i);font-family:inherit;outline:none;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;container-type:size}
.pri-s{position:absolute;z-index:0;isolation:isolate;left:0;top:10%;width:min(65cqw,116cqh);height:80%;transition:opacity .5s}
.pri-c{position:absolute;inset:0;display:grid;place-items:center;will-change:transform,filter,opacity}
.pri-f{all:unset;box-sizing:border-box;position:relative;width:90%;height:90%;padding:min(8px,1.4cqw) min(8px,1.4cqw) min(40px,6cqw);background:var(--pri-f);cursor:pointer;display:block;transition:padding .3s cubic-bezier(0,0,.2,1)}
.pri-c[data-front] .pri-f:hover{padding:min(12px,2cqw) min(12px,2cqw) min(44px,7cqw)}
.pri-f img,.pri-f>div{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;overflow:hidden}
.pri-f:focus-visible{outline:3px solid var(--pri-i);outline-offset:3px}
.pri:focus-visible{outline:3px solid var(--pri-i);outline-offset:-5px}
.pri-n,.pri-h{position:absolute;bottom:18px;font-size:16px;font-weight:600;font-variant-numeric:tabular-nums;pointer-events:none;z-index:2}
.pri-n{left:20px}.pri-h{right:20px}
.pri-d{position:absolute;inset:0;border:0;padding:0;width:100%;background:rgb(0 0 0/.72);opacity:0;pointer-events:none;transition:opacity .6s;z-index:3;cursor:pointer}
.pri-p{position:absolute;top:0;right:0;bottom:0;width:50%;box-sizing:border-box;background:var(--pri-p);color:var(--pri-q);transform:translateX(100%);visibility:hidden;transition:transform .8s cubic-bezier(.76,0,.18,1),visibility 0s .8s;z-index:4;display:flex;flex-direction:column;padding:clamp(20px,3cqw,44px);overflow:auto;scrollbar-width:none;user-select:text;-webkit-user-select:text;touch-action:pan-y}
.pri-p::-webkit-scrollbar{display:none}
.pri[data-open] .pri-d{opacity:1;pointer-events:auto}
.pri[data-open] .pri-p{transform:none;visibility:visible;transition-delay:0s}
.pri-x{all:unset;align-self:flex-end;font-size:16px;font-weight:650;cursor:pointer;padding:10px 14px;margin:-10px -14px 0}
.pri-x:focus-visible{outline:3px solid currentColor;border-radius:8px}
.pri-t{font-size:clamp(34px,6.600cqw,96px);line-height:.95;font-weight:780;letter-spacing:-.06em;margin:clamp(24px,9cqh,96px) 0 0;text-wrap:balance}
.pri-o{font-size:16px;margin-top:14px;opacity:.72}
.pri-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:20px 24px;margin:clamp(24px,5cqh,52px) 0 clamp(28px,6cqh,60px)}
.pri-g dt{font-size:14px;opacity:.68}
.pri-g dd{margin:3px 0 0;font-size:17px;font-weight:600}
.pri-w{margin-top:auto;font-size:clamp(17px,1.500cqw,20px);line-height:1.5;max-width:58ch}
@container (max-width:700px){.pri-p{width:100%;top:26%}.pri-s{width:82cqw;top:16%;height:58%}.pri-p{transform:translateY(100%)}}
@media(prefers-reduced-motion:reduce){.pri *{transition-duration:.01ms!important}}
`;

const WORDS = { hint: "Scroll to explore", close: "Close", story: "Read about" };

export function Prints({ items, index, defaultIndex = 0, onIndexChange, loop = true, wheel = true, frame = "#0a0a0b", background = "#000", ink = "#fff", panel = "#e4e4e7", panelInk = "#000", children, words = WORDS, label = "Photographs", className, style }: PrintsProps) {
  const root = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultIndex);
  const n = items.length;
  const mod = (v: number) => ((v % n) + n) % n;
  // `own` counts on past the end when the stack goes round; an index from outside is reached the short way.
  let at = own;
  if (index !== undefined && mod(own) !== mod(index)) { at = loop ? own + mod(index - own + Math.floor(n / 2)) - Math.floor(n / 2) : index; setOwn(at); }
  const real = mod(at);
  const [open, setOpen] = useState(false);
  const move = useRef({ x: at, from: at, to: at, t0: 0, raf: 0 });
  const wide = useRef(936);

  const paint = useCallback(() => {
    const p = move.current.x, W = wide.current;
    box.current?.querySelectorAll<HTMLElement>(".pri-c").forEach((el) => {
      // How far back in the fan: 0 is the front, below 0 has been dealt.
      const d = Number(el.dataset.i) - p, a = Math.abs(d);
      const see = d < 0 ? Math.max(0, 1 + d) : d < 6 ? 1 : Math.max(0, 1 - (d - 6) / 4);
      el.style.visibility = see > 0.001 ? "visible" : "hidden";
      if (see <= 0.001) return;
      el.style.opacity = see.toFixed(3);
      el.style.transform = `translate3d(${(d * W * 0.107).toFixed(2)}px,0,0) rotate(${(-5 * d).toFixed(3)}deg) scale(${Math.max(0, 1 - a * 0.05).toFixed(4)})`;
      el.style.filter = a < 0.002 ? "none" : `blur(${(a * 2).toFixed(2)}px) brightness(${Math.max(0, 1 - a * 0.1).toFixed(3)})`;
    });
  }, []);

  useEffect(() => {
    const m = move.current;
    if (m.to === at) return;
    m.from = m.x; m.to = at; m.t0 = performance.now();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { m.x = at; paint(); return; }
    cancelAnimationFrame(m.raf);
    const tick = (now: number) => {
      const t = Math.min(1, (now - m.t0) / 800);
      m.x = m.from + (m.to - m.from) * (1 - (1 - t) ** 4);
      paint();
      if (t < 1) m.raf = requestAnimationFrame(tick);
    };
    m.raf = requestAnimationFrame(tick);
  }, [at, paint]);
  useEffect(() => {
    const m = move.current;
    const ro = new ResizeObserver(() => { wide.current = box.current?.clientWidth ?? 936; paint(); });
    ro.observe(box.current!);
    paint();
    return () => { ro.disconnect(); cancelAnimationFrame(m.raf); m.to = m.x; };
  }, [paint]);

  // Prints that have just joined the stack take their places before anything is seen.
  useLayoutEffect(paint);

  const go = useCallback((to: number) => { const v = loop ? to : Math.max(0, Math.min(n - 1, to)); if (v === at) return; setOwn(v); onIndexChange?.(((v % n) + n) % n); }, [at, loop, n, onIndexChange]);

  // One step for one turn, and no more until it has had a moment; a trackpad keeps rolling long after the fingers left.
  const roll = useRef({ sum: 0, at: 0, last: 0 });
  useEffect(() => {
    const el = root.current!;
    const w = (e: WheelEvent) => {
      if (!wheel || e.ctrlKey || open) return;
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const dir = Math.sign(d), now = e.timeStamp, r = roll.current;
      const edge = !loop && ((dir > 0 && at === n - 1) || (dir < 0 && at === 0));
      if (edge && now - r.at > 500) return;
      e.preventDefault();
      if (now - r.last > 160 || Math.sign(r.sum) !== dir) r.sum = 0;
      r.last = now; r.sum += d;
      if (Math.abs(r.sum) < 28 || now - r.at < 170) return;
      r.at = now; r.sum = 0;
      go(at + dir);
    };
    el.addEventListener("wheel", w, { passive: false });
    return () => el.removeEventListener("wheel", w);
  }, [wheel, open, at, go, loop, n]);

  const hand = useRef<{ x: number; at: number; moved: boolean } | null>(null);
  const skip = useRef(false);
  const drag = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    const dx = e.clientX - h.x;
    if (Math.abs(dx) > 8) h.moved = true;
    if (h.moved) go(h.at - Math.round(dx / Math.max(60, wide.current * 0.14)));
  };
  const close = () => { setOpen(false); root.current?.querySelector<HTMLElement>("[data-front] .pri-f")?.focus({ preventScroll: true }); };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) { close(); return; }
    if (open) return;
    const to = ({ ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: at - real, End: at - real + n - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };
  const it = items[real]!;
  // Two already dealt, so they can come back, and ten deep into the fan.
  const cards: number[] = [];
  for (let i = at - 3; i <= at + 11; i++) if (loop || (i >= 0 && i < n)) cards.push(i);

  return (
    <div ref={root} className={`pri${className ? ` ${className}` : ""}`} data-open={open || undefined} tabIndex={0} role="group" aria-roledescription="stack" aria-label={label} style={{ "--pri-b": background, "--pri-i": ink, "--pri-f": frame, "--pri-p": panel, "--pri-q": panelInk, ...style } as CSSProperties} onKeyDown={key}
      onPointerDown={(e) => { if (!open && !e.button) { skip.current = false; hand.current = { x: e.clientX, at, moved: false }; } }} onPointerMove={drag} onPointerUp={() => { skip.current = !!hand.current?.moved; hand.current = null; }} onPointerCancel={() => { hand.current = null; }} onPointerLeave={() => { hand.current = null; }}>
      <style href="aceternal-prints" precedence="medium">{CSS}</style>
      <div ref={box} className="pri-s" inert={open}>
        {cards.map((i) => { const p = items[mod(i)]!; return (
          <div key={i} className="pri-c" data-i={i} data-front={i === at || undefined} style={{ zIndex: at + 20 - i, pointerEvents: i < at ? "none" : undefined }}>
            <button type="button" className="pri-f" tabIndex={i === at ? 0 : -1} aria-hidden={i !== at || undefined} aria-label={i === at ? `${words.story} ${p.title}, ${real + 1} of ${n}` : undefined} onClick={() => { if (skip.current) { skip.current = false; return; } if (i === at) { if (p.text || p.facts) setOpen(true); } else go(i); }}>
              {typeof p.src === "string"
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={p.src} alt="" draggable={false} /> : <div>{p.src}</div>}
            </button>
          </div>
        ); })}
      </div>
      {children}
      <div className="pri-n" aria-live="polite">{n > 1 ? Math.round((real / (n - 1)) * 100) : 100}%</div>
      <div className="pri-h">{words.hint}</div>
      <button type="button" className="pri-d" aria-hidden tabIndex={-1} onClick={close} />
      <div className="pri-p" role="dialog" aria-label={it.title} inert={!open}>
        <button type="button" className="pri-x" onClick={close}>{words.close}</button>
        <h3 className="pri-t">{it.title}</h3>
        {it.note && <div className="pri-o">{it.note}</div>}
        {it.facts && <dl className="pri-g">{it.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {it.text && <div className="pri-w">{it.text}</div>}
      </div>
    </div>
  );
}
