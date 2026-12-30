"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

/*
  LineNav: a list of links along a ruler. The line of the page you are on, or point at, springs out and pushes its
  name along. React only, and nothing but transforms move.
*/

export type LineNavItem = { title: string; href: string };

export type LineNavProps = {
  /** The links, in order. */
  items: LineNavItem[];
  /** The href of the current page. Leave it out and the last link pressed is current. */
  active?: string;
  /** Which one is current at first, when active is left out. */
  defaultActive?: string;
  /** Called when a link is pressed. Call event.preventDefault() to use your own router. */
  onPick?: (item: LineNavItem, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Small lines between two names. */
  ticks?: number;
  /** In a list that scrolls, bring the current one into view. */
  reveal?: boolean;
  /** Name of the list for screen readers. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

/** A spring (200 stiff, 20 damped) as a CSS easing: it goes 4% too far and comes back. */
const SPRING = `linear(${Array.from({ length: 41 }, (_, i) => {
  const t = (i / 40) * 0.6, a = Math.exp(-10 * t);
  return i === 40 ? 1 : +(1 - a * (Math.cos(10 * t) + Math.sin(10 * t))).toFixed(4);
}).join()})`;

const CSS = `
.lnn{--row:9px;width:240px;max-width:100%;font-size:14px;line-height:20px}
.lnn ul{list-style:none;margin:0;padding:6px 0}
.lnn li+li{margin-top:calc(var(--n)*var(--row))}
.lnn li{position:relative;height:var(--row)}
.lnn a{position:absolute;left:0;right:0;top:50%;height:calc((var(--n) + 1)*var(--row));min-height:20px;transform:translateY(-50%);display:flex;align-items:center;color:inherit;text-decoration:none;border-radius:4px;outline-offset:2px;outline-color:currentColor;-webkit-tap-highlight-color:transparent}
.lnn a::before,.lnn i{content:"";position:absolute;left:0;height:1px;background:currentColor;opacity:.2}
.lnn i{width:24px}
.lnn a::before{top:calc(50% - .5px);width:40px;transform:scaleX(.6);transform-origin:0 50%;transition:transform .6s ${SPRING},opacity .15s ease-out}
.lnn span{margin-left:36px;padding-right:16px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.62;transition:transform .6s ${SPRING},opacity .15s ease-out}
.lnn a[aria-current]::before,.lnn a:focus-visible::before{transform:none;opacity:1}
.lnn a[aria-current] span,.lnn a:focus-visible span{transform:translateX(16px);opacity:1}
@media (hover:hover){.lnn a:hover::before{transform:none;opacity:1}.lnn a:hover span{transform:translateX(16px);opacity:1}}
@media (prefers-reduced-motion:reduce){.lnn a::before,.lnn span{transition:opacity .15s}}
`;

export function LineNav({ items, active, defaultActive, onPick, ticks = 2, reveal = true, label = "Pages", className, style }: LineNavProps) {
  const root = useRef<HTMLElement>(null);
  const [own, setOwn] = useState(defaultActive);
  const now = active ?? own;

  useEffect(() => {
    const link = reveal ? root.current?.querySelector<HTMLElement>("[aria-current]") : null;
    let box = link?.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    // Only a list that scrolls by itself, never the page.
    if (!link || !box || box === document.body || box === document.documentElement) return;
    const a = link.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top + a.height / 2 - b.top - b.height / 2;
  }, [now, reveal]);

  return (
    <nav ref={root} aria-label={label} className={`lnn${className ? ` ${className}` : ""}`} style={{ "--n": ticks, ...style } as CSSProperties}>
      <style href="lnn" precedence="default">{CSS}</style>
      <ul>
        {items.map((item, n) => (
          <li key={item.href}>
            <a href={item.href} aria-current={item.href === now ? "page" : undefined} onClick={(e) => { setOwn(item.href); onPick?.(item, e); }}>
              <span>{item.title}</span>
            </a>
            {n < items.length - 1 ? Array.from({ length: ticks }, (_, i) => <i key={i} aria-hidden style={{ top: `calc(50% - .5px + ${i + 1}*var(--row))` }} />) : null}
          </li>
        ))}
      </ul>
    </nav>
  );
}
