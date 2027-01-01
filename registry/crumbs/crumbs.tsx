"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
  Crumbs: the way to where you are, always whole. When the room runs out no step is hidden behind three dots: the long
  names give up some of their width, and the one you point at takes its full width back from the others. Steps you go
  into grow at the end, steps you leave close up. React only.
*/

export type Crumb = { id: string; label: string; /** An svg, 16 to 20 px. */ icon?: ReactNode; href?: string };

export type CrumbsProps = {
  /** From the top down. The last one is where you are. */
  items: Crumb[];
  onSelect?: (id: string, index: number) => void;
  ink?: string;
  /** Colour behind the step you point at. */
  wash?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
/** Least width of a step, in em: an icon or a letter, and its arrow. Without the room for that the arrow goes too. */
const LEAST = 3.05, TIGHT = 1.8, MS = 460;
const CSS = `
.crb{display:flex;min-width:0;margin:0;padding:0;list-style:none;overflow:hidden;color:var(--ink);letter-spacing:-.012em;line-height:1.3}
.crb li{position:relative;flex:none;width:0;overflow:hidden}
.crb[data-on] li{transition:width ${MS}ms ${SPRING},opacity .25s}
.crb li[data-out]{opacity:0;pointer-events:none}
.crb li>div{display:flex;align-items:center;width:max-content}
.crb a,.crb button{display:flex;align-items:center;gap:.5em;height:2.25em;padding:0 .6em;border:0;border-radius:.6em;background:none;color:inherit;font:inherit;letter-spacing:inherit;text-decoration:none;white-space:nowrap;cursor:pointer;outline-offset:-2px;outline-color:currentColor;transition:background-color .2s;-webkit-tap-highlight-color:transparent}
.crb a span,.crb button span{opacity:.62;transition:opacity .2s}
.crb li:hover span,.crb li:focus-within span,.crb [aria-current] span{opacity:1}
.crb [aria-current]{font-weight:600;cursor:default}
.crb a:hover,.crb button:not([aria-current]):hover{background:var(--wash)}
.crb svg{flex:none;display:block}
.crb .crb-s{width:1.05em;height:1.05em;opacity:.3}
.crb li[data-cut]>div{-webkit-mask:linear-gradient(90deg,#000 calc(var(--w) - 3.1em),#0000 calc(var(--w) - 1.05em),#0000 calc(var(--w) - 1.05em));mask:linear-gradient(90deg,#000 calc(var(--w) - 3.1em),#0000 calc(var(--w) - 1.05em))}
.crb li[data-cut]::after{content:"";position:absolute;right:0;top:50%;width:1.05em;height:1.05em;margin-top:-.525em;background:var(--ink);opacity:.3;-webkit-mask:var(--chev) center/contain no-repeat;mask:var(--chev) center/contain no-repeat}
.crb li[data-cut][data-tight]>div{-webkit-mask:linear-gradient(90deg,#000 calc(var(--w) - 1em),#0000 var(--w));mask:linear-gradient(90deg,#000 calc(var(--w) - 1em),#0000 var(--w))}
.crb li[data-cut][data-tight]:not(:last-child)>div{-webkit-mask:linear-gradient(90deg,#000 calc(var(--w) - 1px),#0000 var(--w));mask:linear-gradient(90deg,#000 calc(var(--w) - 1px),#0000 var(--w))}
.crb li[data-cut][data-tight]::after{content:none}
@media (prefers-reduced-motion:reduce){.crb[data-on] li{transition:none}}
`;
const CHEV = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.400' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9.500 5.500 6.500 6.500-6.500 6.500'/%3E%3C/svg%3E")`;

/** Everybody gets what they need as long as there is room. Then the widest give first, all down to the same width. */
function share(need: number[], room: number, keep: Set<number>, least: number) {
  if (need.reduce((a, b) => a + b, 0) <= room) return need;
  const given = need.slice();
  let left = room - [...keep].reduce((a, i) => a + need[i]!, 0);
  const rest = need.map((w, i) => [w, i] as const).filter(([, i]) => !keep.has(i)).sort((a, b) => a[0] - b[0]);
  rest.forEach(([w, i], n) => { const fair = Math.max(least, left / (rest.length - n)); given[i] = Math.min(w, fair); left -= given[i]!; });
  return given;
}

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Crumbs({ items, onSelect, ink = "#17171a", wash = "#17171a12", label = "You are here", className, style }: CrumbsProps) {
  const list = useRef<HTMLOListElement>(null);
  const [point, setPoint] = useState<string | null>(null);
  const [seen, setSeen] = useState(items);
  const [gone, setGone] = useState<Crumb[]>([]);

  // Steps that were just left stay for a moment, to close up.
  if (items !== seen) {
    setSeen(items);
    setGone(seen.filter((s) => !items.some((i) => i.id === s.id)));
  }
  useEffect(() => { if (!gone.length) return; const t = setTimeout(() => setGone([]), MS); return () => clearTimeout(t); }, [gone]);

  const fit = useRef(() => {});
  useBefore(() => {
    fit.current = () => {
      const el = list.current!, li = ([...el.children] as HTMLElement[]), live = li.filter((l) => l.dataset.out === undefined);
      const need = live.map((l) => Math.ceil((l.firstElementChild as HTMLElement).offsetWidth)), last = need.length - 1, at = items.findIndex((i) => i.id === point);
      const em = parseFloat(getComputedStyle(el).fontSize), full = LEAST * em, room = el.clientWidth, want = need.slice(), keep = new Set([last]);
      // Where you are is the last thing to give way.
      const least = last ? Math.min(full, Math.max(TIGHT * em, (room - need[last]!) / last)) : full;
      want[last] = Math.min(need[last]!, Math.max(full, room - last * least));
      // The one you point at takes what the others can spare.
      if (at >= 0 && at !== last) { const spare = room - want[last]! - (last - 1) * least; if (spare > full) { want[at] = Math.min(need[at]!, spare); keep.add(at); } }
      const got = share(want, room, keep, least);
      live.forEach((l, i) => { l.style.width = `${got[i]!.toFixed(1)}px`; l.style.setProperty("--w", `${got[i]!.toFixed(1)}px`); l.toggleAttribute("data-cut", got[i]! < need[i]! - 1); l.toggleAttribute("data-tight", got[i]! < full * 0.9 || i === last); });
      li.forEach((l) => { if (l.dataset.out !== undefined) l.style.width = "0px"; });
    };
    // Lets a new step start from nothing.
    void list.current!.offsetWidth;
    fit.current();
  });
  useEffect(() => {
    const el = list.current!, run = () => { delete el.dataset.on; fit.current(); void el.offsetWidth; el.dataset.on = ""; }, o = new ResizeObserver(run);
    o.observe(el.parentElement!);
    document.fonts?.ready.then(run);
    return () => o.disconnect();
  }, []);

  const all = [...items.map((c) => ({ c, out: false })), ...gone.map((c) => ({ c, out: true }))];
  return (
    <nav aria-label={label} className={className} style={{ minWidth: 0, ...style }}>
      <style href="crumbs" precedence="default">{CSS}</style>
      <ol ref={list} className="crb" style={{ "--ink": ink, "--wash": wash, "--chev": CHEV } as CSSProperties} onPointerLeave={() => setPoint(null)}>
        {all.map(({ c, out }, i) => {
          const here = i === items.length - 1, body = <>{c.icon}<span>{c.label}</span></>, props = { "aria-current": here && !out ? ("page" as const) : undefined, tabIndex: out ? -1 : undefined, onFocus: () => setPoint(c.id), onClick: () => { if (!here && !out) onSelect?.(c.id, i); } };
          return (
            <li key={c.id} data-out={out ? "" : undefined} aria-hidden={out || undefined} onPointerEnter={(e) => { if (e.pointerType !== "touch") setPoint(c.id); }}>
              <div>{c.href ? <a href={c.href} {...props}>{body}</a> : <button type="button" {...props}>{body}</button>}{here && !out ? null : <svg className="crb-s" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9.500 5.500 6.500 6.500-6.500 6.500" /></svg>}</div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
