"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer, type ReactNode } from "react";
import { createPortal } from "react-dom";

/*
  Choice: a select that opens around what is chosen. The chosen line stays exactly where it was and the others unfold
  above and below it, so the pointer is already in the list. Take another and the list closes onto it while it travels
  into the field. Press, pull and let go works too, all in one movement. React only.
*/

export type ChoiceOption = {
  value: string;
  label: string;
  /** Small words at the end of the line: a price, a size. */
  note?: string;
  /** Something in front of the label: an icon or a dot of colour. */
  mark?: ReactNode;
};

export type ChoiceProps = {
  options: ChoiceOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** What it is about, read out by screen readers. */
  label: string;
  /** Height of the field and of every line, in px. */
  height?: number;
  paper?: string;
  ink?: string;
  /** Colour behind the line you point at, and its words. */
  accent?: string;
  accentInk?: string;
  disabled?: boolean;
  /** Name in a form. */
  name?: string;
  className?: string;
  style?: CSSProperties;
};

type Box = { left: number; top: number; width: number; tall: number; full: number; scroll: number; y: number; css: CSSProperties };

/** PAD is the rim of the list, WIDE how far it stands out past the field on either side. */
const PAD = 6, EDGE = 10, WIDE = 7;
const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
const CSS = `
.chc{position:relative;display:flex;align-items:center;gap:10px;width:100%;height:var(--h);box-sizing:border-box;padding:0 14px 0 16px;border:0;border-radius:13px;background:var(--paper);color:var(--ink);font:inherit;font-weight:500;letter-spacing:-.012em;text-align:left;cursor:pointer;box-shadow:0 0 0 1px color-mix(in srgb,var(--ink) 13%,transparent),0 1px 2px #0000000a;transition:box-shadow .2s;outline-offset:2px;outline-color:var(--accent);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.chc:hover{box-shadow:0 0 0 1px color-mix(in srgb,var(--ink) 30%,transparent),0 1px 2px #0000000a}
.chc:disabled{opacity:.45;pointer-events:none}
.chc b,.chc-r b{flex:1;min-width:0;font:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.35}
.chc small,.chc-r small{font:inherit;font-size:.9em;font-variant-numeric:tabular-nums;opacity:.55;white-space:nowrap}
.chc svg,.chc-r svg{flex:none}
.chc>i,.chc-r>i{flex:none;display:grid;place-items:center;font-style:normal}
.chc-w{position:absolute;z-index:1000;-webkit-user-select:none;user-select:none;font-weight:500;letter-spacing:-.012em}
.chc-w::before{content:"";position:absolute;inset:0;border-radius:16px;box-shadow:0 0 0 1px color-mix(in srgb,var(--ink) 11%,transparent),0 2px 6px #0000000f,0 26px 54px -18px #00000047;animation:chc-f .3s .12s backwards}
.chc-w[data-shut]::before{opacity:0;transition:opacity .12s}
.chc-l{position:relative;height:100%;box-sizing:border-box;padding:${PAD}px;border-radius:16px;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none;background:var(--paper);color:var(--ink)}
.chc-l::-webkit-scrollbar{display:none}
.chc-g{position:absolute;left:${PAD}px;right:${PAD}px;top:${PAD}px;height:var(--h);border-radius:11px;background:var(--accent);transition:transform .22s ${SPRING},opacity .15s}
.chc-r{position:relative;display:flex;align-items:center;gap:10px;height:var(--h);padding:0 ${14 + WIDE - PAD}px 0 ${16 + WIDE - PAD}px;cursor:pointer;transition:color .12s}
.chc-r[data-at]{color:var(--accent-ink)}
.chc-r[data-at] small{opacity:.8}
.chc-w[data-shut] .chc-g{opacity:0}
.chc-w[data-shut] .chc-r{color:var(--ink);transition:opacity .16s,color .16s}
.chc-w[data-shut] .chc-r:not([data-at]){opacity:0}
@keyframes chc-f{from{opacity:0}}
`;
const Arrows = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" opacity=".5" aria-hidden><path d="m8 9.500 4-4 4 4M8 14.500l4 4 4-4" /></svg>;
const Tick = ({ on }: { on: boolean }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" opacity={on ? 1 : 0} aria-hidden><path d="m5.500 12.500 4.300 4.300 8.700-9.600" /></svg>;

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Choice({ options, value, defaultValue, onChange, label, height = 48, paper = "#ffffff", ink = "#17171a", accent = "#2563eb", accentInk = "#ffffff", disabled, name, className, style }: ChoiceProps) {
  const id = useId();
  const field = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const now = value ?? own, chosen = Math.max(0, options.findIndex((o) => o.value === now)), it = options[chosen];
  const [box, setBox] = useState<Box | null>(null);
  const [at, setAt] = useState(0);
  const [shut, setShut] = useState(false);
  const finger = useRef(false), typed = useRef({ s: "", t: 0 }), busy = useRef(false);

  const open = () => {
    if (box || busy.current) return;
    const el = field.current!, r = el.getBoundingClientRect(), full = options.length * height + PAD * 2, tall = Math.min(full, innerHeight - EDGE * 2), line = PAD + chosen * height;
    // The chosen line over the field. Where the screen ends, the list moves or scrolls as little as it has to.
    const want = r.top - line, scroll = Math.min(full - tall, Math.max(0, EDGE - want)), top = Math.min(innerHeight - EDGE - tall, Math.max(EDGE, want + scroll));
    const f = getComputedStyle(el);
    setBox({ left: r.left + scrollX - WIDE, top: top + scrollY, width: r.width + WIDE * 2, tall, full, scroll, y: r.top - top, css: { fontFamily: f.fontFamily, fontSize: f.fontSize } });
    setAt(chosen);
    setShut(false);
  };

  const close = useCallback((pick: number | null) => {
    const el = panel.current;
    if (!box || !el || busy.current) return;
    busy.current = true;
    const list = el.querySelector<HTMLElement>(".chc-l")!, i = pick ?? chosen, y = PAD + i * height - list.scrollTop, go = box.y - y;
    setAt(i);
    setShut(true);
    const done = () => { busy.current = false; setBox(null); };
    if (pick !== null && options[pick]!.value !== now) { setOwn(options[pick]!.value); onChange?.(options[pick]!.value); }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const run = list.animate([{ clipPath: "inset(0 0 0 0 round 16px)", transform: "none" }, { clipPath: `inset(${y}px ${WIDE}px ${box.tall - y - height}px ${WIDE}px round 13px)`, transform: `translateY(${go}px)` }], { duration: 300, easing: "cubic-bezier(.3,.1,.1,1)", fill: "both" });
    run.onfinish = done;
  }, [box, chosen, height, now, onChange, options]);

  useBefore(() => {
    if (!box) return;
    const list = panel.current!.querySelector<HTMLElement>(".chc-l")!;
    list.scrollTop = box.scroll;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    list.animate([{ clipPath: `inset(${box.y}px ${WIDE}px ${box.tall - box.y - height}px ${WIDE}px round 13px)` }, { clipPath: "inset(0 0 0 0 round 16px)" }], { duration: 420, easing: SPRING });
  }, [box, height]);

  useEffect(() => {
    if (!box) return;
    const away = (e: PointerEvent) => { const t = e.target as Node; if (!panel.current?.contains(t) && !field.current?.contains(t)) close(null); };
    const gone = () => close(null);
    document.addEventListener("pointerdown", away);
    addEventListener("resize", gone);
    return () => { document.removeEventListener("pointerdown", away); removeEventListener("resize", gone); };
  }, [box, close]);

  const act = useRef(close);
  useEffect(() => { act.current = close; });
  const under = (x: number, y: number) => { const r = document.elementFromPoint(x, y)?.closest<HTMLElement>(".chc-r"); return r && panel.current?.contains(r) ? +r.dataset.i! : null; };

  // With a mouse it opens on the way down, so that one press can open, choose and close.
  const down = (e: RPointer) => {
    finger.current = e.pointerType === "touch";
    if (finger.current || e.button || box) return;
    const t = e.timeStamp, { clientX: x, clientY: y } = e;
    open();
    const move = (m: PointerEvent) => { const i = under(m.clientX, m.clientY); if (i !== null) setAt(i); };
    const up = (m: PointerEvent) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      if (m.timeStamp - t > 280 || Math.hypot(m.clientX - x, m.clientY - y) > 6) act.current(under(m.clientX, m.clientY));
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
  };

  const aim = (i: number) => {
    setAt(i);
    const l = panel.current?.querySelector<HTMLElement>(".chc-l");
    if (l) l.scrollTop = Math.min(i * height, Math.max(l.scrollTop, i * height + height + PAD * 2 - l.clientHeight));
  };
  const key = (e: KeyboardEvent) => {
    const n = options.length, k = e.key;
    if (!box) { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) { e.preventDefault(); open(); } else if (k.length !== 1) return; }
    else if (k === "Escape") { e.preventDefault(); return close(null); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); return close(at); }
    else if (k === "Tab") return close(at);
    else if (k === "ArrowDown" || k === "ArrowUp" || k === "Home" || k === "End") { e.preventDefault(); return aim(k === "Home" ? 0 : k === "End" ? n - 1 : Math.min(n - 1, Math.max(0, at + (k === "ArrowDown" ? 1 : -1)))); }
    if (k.length !== 1 || k === " " || e.metaKey || e.ctrlKey) return;
    const q = typed.current;
    q.s = e.timeStamp - q.t < 700 ? q.s + k.toLowerCase() : k.toLowerCase();
    q.t = e.timeStamp;
    const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(q.s));
    if (hit < 0) return;
    if (box) aim(hit); else { setOwn(options[hit]!.value); onChange?.(options[hit]!.value); }
  };

  const vars = { "--h": `${height}px`, "--paper": paper, "--ink": ink, "--accent": accent, "--accent-ink": accentInk } as CSSProperties;
  const line = (o: ChoiceOption) => <>{o.mark ? <i>{o.mark}</i> : null}<b>{o.label}</b>{o.note ? <small>{o.note}</small> : null}</>;

  return (
    <>
      <style href="choice" precedence="default">{CSS}</style>
      <button ref={field} type="button" role="combobox" aria-label={label} aria-haspopup="listbox" aria-expanded={!!box} aria-controls={box ? id : undefined} aria-activedescendant={box ? `${id}${at}` : undefined} disabled={disabled} className={className ? `chc ${className}` : "chc"} style={{ ...vars, ...style }} onPointerDown={down} onClick={() => { if (finger.current) open(); }} onKeyDown={key} onBlur={() => close(null)}>
        {it ? line(it) : null}<Arrows />
      </button>
      {name ? <input type="hidden" name={name} value={now ?? ""} /> : null}
      {box ? createPortal(
        <div ref={panel} className="chc-w" data-shut={shut ? "" : undefined} style={{ ...vars, ...box.css, left: box.left, top: box.top, width: box.width, height: box.tall }} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()}>
          <div id={id} role="listbox" aria-label={label} className="chc-l">
            <div className="chc-g" style={{ transform: `translateY(${at * height}px)` }} />
            {options.map((o, i) => <div key={o.value} id={`${id}${i}`} data-i={i} role="option" aria-selected={i === chosen} data-at={i === at ? "" : undefined} className="chc-r" onPointerMove={() => { if (!shut && at !== i) setAt(i); }} onClick={() => close(i)}>{line(o)}<Tick on={i === chosen} /></div>)}
          </div>
        </div>, document.body) : null}
    </>
  );
}
