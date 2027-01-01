"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer, type ReactNode } from "react";

/*
  Hint: a toolbar with one tooltip for all its buttons. The names stand side by side on one dark strip and the tooltip is
  a window onto it, so from button to button it slides, takes the width of the next name and lets the ones between run
  by. React only.
*/

export type HintItem = {
  id: string;
  /** Name of the tool, and what the tooltip says. */
  label: string;
  /** An svg, 20 to 24 px. */
  icon: ReactNode;
  /** Its shortcut, shown beside the name. */
  keys?: string;
  /** Leaves a gap before this one. */
  gap?: boolean;
};

export type HintProps = {
  items: HintItem[];
  /** The id of the chosen tool. Leave it out and the bar remembers for itself. Null for a bar of plain buttons. */
  value?: string | null;
  defaultValue?: string | null;
  onSelect?: (id: string) => void;
  /** Which side of the bar the tooltip is on. */
  side?: "top" | "bottom";
  /** Size of a button, in px. */
  size?: number;
  /** How long the pointer has to rest before the first tooltip, in ms. After that they follow at once. */
  delay?: number;
  /** Colours: the bar, the icons, the chosen tool, and the tooltip with its words. */
  paper?: string;
  ink?: string;
  accent?: string;
  tip?: string;
  tipInk?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
const CSS = `
.hnt{position:relative;display:inline-flex;gap:2px;padding:6px;border-radius:calc(var(--s)*.25 + 9px);background:var(--paper);color:var(--ink);box-shadow:0 0 0 1px color-mix(in srgb,var(--ink) 9%,transparent),0 1px 2px #0000000d,0 18px 40px -18px #00000038;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.hnt button{position:relative;display:grid;place-items:center;width:var(--s);height:var(--s);padding:0;border:0;border-radius:calc(var(--s)*.25 + 3px);background:none;color:inherit;cursor:pointer;outline-offset:-2px;outline-color:var(--accent);transition:color .2s;-webkit-tap-highlight-color:transparent}
.hnt button[data-gap]{margin-left:13px}
.hnt button[data-gap]::before{content:"";position:absolute;left:-8px;top:24%;bottom:24%;width:1px;background:var(--ink);opacity:.14}
.hnt button[aria-pressed=true]{color:#fff}
.hnt button svg{display:block;transition:scale .35s ${SPRING}}
.hnt button:active svg{scale:.86}
.hnt-p,.hnt-o{position:absolute;left:0;top:6px;width:var(--s);height:var(--s);border-radius:calc(var(--s)*.25 + 3px);pointer-events:none;transition:transform .42s ${SPRING},opacity .2s}
.hnt-o{background:var(--ink);opacity:0}
.hnt-o[data-on]{opacity:.07}
.hnt-p{background:var(--accent)}
.hnt-t{position:absolute;left:0;width:0;overflow:hidden;border-radius:10px;background:var(--tip);box-shadow:0 8px 22px -4px #00000040;pointer-events:none;opacity:0;--go:0s;transition:opacity .16s,translate .3s ${SPRING},visibility .3s,transform var(--go) ${SPRING},width var(--go) ${SPRING};visibility:hidden}
.hnt-t[data-side=top]{bottom:calc(100% + 10px);translate:0 6px}
.hnt-t[data-side=bottom]{top:calc(100% + 10px);translate:0 -6px}
.hnt-t[data-on]{opacity:1;translate:none;visibility:visible}
.hnt-s{display:flex;width:max-content;transition:transform var(--go) ${SPRING};color:var(--tip-ink);font-size:14px;line-height:20px;font-weight:550;letter-spacing:-.008em;white-space:nowrap}
.hnt-s span{display:flex;gap:9px;padding:8px 12px}
.hnt-s kbd{font:inherit;opacity:.56}
@media (prefers-reduced-motion:reduce){.hnt *{transition-duration:.01s!important}}
`;

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Hint({ items, value, defaultValue = null, onSelect, side = "top", size = 44, delay = 320, paper = "#ffffff", ink = "#17171a", accent = "#2563eb", tip = "#17171a", tipInk = "#ffffff", label = "Tools", className, style }: HintProps) {
  const bar = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [own, setOwn] = useState(defaultValue);
  const [at, setAt] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [tab, setTab] = useState(0);
  const chosen = items.findIndex((i) => i.id === (value === undefined ? own : value));
  const spot = (i: number) => 6 + i * (size + 2) + 13 * items.slice(0, i + 1).filter((t, n) => t.gap && n).length;

  useEffect(() => () => clearTimeout(timer.current), []);

  // Slide the strip until the right name is over the button, and close the window around it.
  const was = useRef(false);
  useBefore(() => {
    const el = strip.current!, name = el.children[at ?? 0] as HTMLElement | undefined;
    if (at === null || !name) return;
    const w = name.offsetWidth, l = name.offsetLeft, home = bar.current!.getBoundingClientRect().left;
    const left = Math.min(document.documentElement.clientWidth - 8 - w, Math.max(8, home + spot(at) + size / 2 - w / 2)) - home;
    const win = el.parentElement!;
    win.style.setProperty("--go", was.current ? ".42s" : "0s");
    win.style.width = `${w}px`;
    win.style.transform = `translateX(${left.toFixed(1)}px)`;
    el.style.transform = `translateX(${-l}px)`;
    was.current = shown;
  });

  const show = (i: number, now: boolean) => {
    clearTimeout(timer.current);
    if (shown || now) { setAt(i); setShown(true); }
    else { setAt(i); timer.current = window.setTimeout(() => setShown(true), delay); }
  };
  const hide = (wait = 140) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => { setShown(false); setAt(null); }, wait); };
  const enter = (i: number) => (e: RPointer) => { if (e.pointerType !== "touch") show(i, false); };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = items.length;
    const to = step ? (tab + step + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (e.key === "Escape") hide(0);
    if (to === null) return;
    e.preventDefault();
    bar.current!.querySelectorAll("button")[to]!.focus();
  };

  return (
    <div ref={bar} role="toolbar" aria-label={label} className={className ? `hnt ${className}` : "hnt"} onKeyDown={key} onPointerLeave={() => hide()} style={{ "--s": `${size}px`, "--paper": paper, "--ink": ink, "--accent": accent, "--tip": tip, "--tip-ink": tipInk, ...style } as CSSProperties}>
      <style href="hint" precedence="default">{CSS}</style>
      <i className="hnt-o" data-on={at !== null && at !== chosen ? "" : undefined} style={{ transform: `translateX(${spot(at ?? Math.max(0, chosen))}px)` }} />
      {chosen >= 0 ? <i className="hnt-p" style={{ transform: `translateX(${spot(chosen)}px)` }} /> : null}
      {items.map((t, i) => (
        <button key={t.id} type="button" tabIndex={i === tab ? 0 : -1} data-gap={t.gap && i ? "" : undefined} aria-label={t.label} aria-keyshortcuts={t.keys} aria-pressed={value === null ? undefined : i === chosen}
          onPointerEnter={enter(i)} onFocus={(e) => { setTab(i); if (e.target.matches(":focus-visible")) show(i, true); }} onBlur={() => hide()}
          onClick={() => { if (value === undefined) setOwn(t.id); onSelect?.(t.id); }}>{t.icon}</button>
      ))}
      <div className="hnt-t" data-side={side} data-on={shown ? "" : undefined} aria-hidden>
        <div ref={strip} className="hnt-s">{items.map((t) => <span key={t.id}>{t.label}{t.keys ? <kbd>{t.keys}</kbd> : null}</span>)}</div>
      </div>
    </div>
  );
}
