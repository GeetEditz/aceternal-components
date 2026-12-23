"use client";

/*
  Menubar: a site navigation with one panel for all its menus. Move from one item to the next and the panel does not
  close and open again: it slides along, takes the new size, and the content follows in the same direction. On a
  narrow page the same bar unfolds into one list. Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type MenubarLink = { label: string; note?: string; href: string; icon?: ReactNode };
export type MenubarItem = {
  label: string;
  /** A plain link. Leave out when there is a menu. */
  href?: string;
  links?: MenubarLink[];
  /** Number of columns in the menu. */
  columns?: 1 | 2;
  /** Anything extra next to the links, such as a picture or a note. */
  aside?: ReactNode;
};

export type MenubarProps = {
  brand: ReactNode;
  items: MenubarItem[];
  /** The button on the right. */
  action?: ReactNode;
  /** Below this width it becomes one list. */
  breakpoint?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.22,1.06,.3,1)";
const CSS = `
.mbr{position:relative;z-index:40;font-size:15px}
.mbr a{color:inherit;text-decoration:none}
.mbr-bar{position:relative;display:flex;align-items:center;justify-content:space-between;height:64px;padding:0 10px 0 22px;border-radius:20px;box-sizing:border-box}
.mbr-items{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:flex;margin:0;padding:0;list-style:none}
.mbr-top{position:relative;z-index:1;display:flex;align-items:center;gap:6px;height:40px;padding:0 15px;border:0;border-radius:12px;background:none;color:inherit;font:inherit;font-weight:500;cursor:pointer;white-space:nowrap}
.mbr-top svg{transition:transform .3s ${EASE};opacity:.6}
.mbr-top[aria-expanded=true] svg{transform:rotate(180deg)}
.mbr :is(a,button):focus-visible{outline:2px solid currentColor;outline-offset:-2px}
.mbr-hover{position:absolute;top:0;left:0;height:40px;border-radius:12px;transition:transform .34s ${EASE},width .34s ${EASE},opacity .2s}
.mbr-panel{position:absolute;top:72px;left:0;overflow:hidden;border-radius:22px;transform-origin:50% 0}
.mbr-page{position:absolute;left:0;top:0;display:flex;padding:10px;box-sizing:border-box;width:max-content;transition:transform .42s ${EASE},opacity .22s}
.mbr-links{display:grid;gap:2px;margin:0;padding:0;list-style:none}
.mbr-link{display:flex;gap:13px;padding:12px 14px;border-radius:14px;transition:background-color .15s}
.mbr-link:hover{background:var(--mbr-soft)}
.mbr-icon{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:11px;background:var(--mbr-soft);transition:background-color .2s,color .2s}
.mbr-link:hover .mbr-icon{background:var(--mbr-ink);color:var(--mbr-paper)}
.mbr-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s ${EASE}}
.mbr-fold[data-open=true]{grid-template-rows:1fr}
.mbr-fold>div{overflow:hidden;min-height:0;visibility:hidden;transition:visibility .45s}
.mbr-fold[data-open=true]>div{visibility:visible}
.mbr-lines path{transition:transform .35s ${EASE};transform-origin:9px 9px}
@media(prefers-reduced-motion:reduce){.mbr *{transition:none!important}}
`;

export function Menubar({ brand, items, action, breakpoint = 760, ink = "#111113", paper = "#ffffff", className, style }: MenubarProps) {
  const root = useRef<HTMLElement>(null);
  const tops = useRef<(HTMLElement | null)[]>([]);
  const pages = useRef<(HTMLDivElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  const [open, setOpen] = useState(-1);
  const [over, setOver] = useState(-1);
  const [box, setBox] = useState({ x: 0, w: 0, h: 0, fresh: true });
  const [pill, setPill] = useState({ x: 0, w: 0, fresh: true });
  const [small, setSmall] = useState(false);
  const [list, setList] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSmall(el.clientWidth < breakpoint);
      setOpen(-1);
    });
    ro.observe(el);
    const away = (e: PointerEvent) => {
      if (!el.contains(e.target as Node)) {
        setOpen(-1);
        setList(false);
      }
    };
    addEventListener("pointerdown", away);
    return () => {
      ro.disconnect();
      removeEventListener("pointerdown", away);
      clearTimeout(timer.current);
    };
  }, [breakpoint]);

  const point = (i: number) => {
    const t = tops.current[i];
    if (!t) return;
    const li = t.parentElement!;
    setPill({ x: li.offsetLeft, w: li.offsetWidth, fresh: over < 0 });
    setOver(i);
  };
  const show = (i: number) => {
    clearTimeout(timer.current);
    const [t, p, el] = [tops.current[i], pages.current[i], root.current];
    if (!t || !p || !el) return setOpen(-1);
    const [a, r] = [t.getBoundingClientRect(), el.getBoundingClientRect()];
    const w = p.offsetWidth;
    // Under its own item, but never outside the bar.
    const x = Math.min(r.width - w, Math.max(0, a.left + a.width / 2 - r.left - w / 2));
    setBox({ x, w, h: p.offsetHeight, fresh: open < 0 });
    setOpen(i);
  };
  const isOpen = open >= 0;
  const later = () => {
    clearTimeout(timer.current);
    // Time to cross the gap, or to cut a corner.
    timer.current = setTimeout(() => {
      setOpen(-1);
      setOver(-1);
    }, 180);
  };

  // The panel comes after the bar in the page, so Tab is led in and out of it by hand.
  const step = (e: React.KeyboardEvent) => {
    if (small || !isOpen) return;
    const links = [...(pages.current[open]?.querySelectorAll<HTMLElement>("a, button") ?? [])];
    const here = document.activeElement as HTMLElement;
    const i = links.indexOf(here);
    let to: HTMLElement | null | undefined;
    if (here === tops.current[open] && (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey))) to = links[0];
    else if (i >= 0 && e.key === "ArrowDown") to = links[i + 1];
    else if (i > 0 && e.key === "ArrowUp") to = links[i - 1];
    else if (i === 0 && (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey))) to = tops.current[open];
    else if (i === links.length - 1 && e.key === "Tab" && !e.shiftKey) {
      to = tops.current[open + 1];
      if (to) setOpen(-1);
    }
    if (!to) return;
    e.preventDefault();
    to.focus();
  };

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const link = (l: MenubarLink) => (
    <li key={l.label}>
      <a className="mbr-link" href={l.href} onClick={() => (setOpen(-1), setList(false))}>
        {l.icon ? <span className="mbr-icon" aria-hidden>{l.icon}</span> : null}
        <span>
          <span style={{ display: "block", fontWeight: 550, lineHeight: 1.35 }}>{l.label}</span>
          {l.note ? <span style={{ display: "block", maxWidth: 210, fontSize: 14, lineHeight: 1.35, color: soft(64) }}>{l.note}</span> : null}
        </span>
      </a>
    </li>
  );

  return (
    <nav
      ref={root}
      aria-label="Main"
      className={`mbr ${className ?? ""}`}
      onPointerLeave={(e) => e.pointerType === "mouse" && later()}
      onPointerEnter={() => clearTimeout(timer.current)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && e.relatedTarget && setOpen(-1)}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return step(e);
        if (isOpen) tops.current[open]?.focus();
        setOpen(-1);
        setList(false);
      }}
      style={{ "--mbr-soft": soft(5), "--mbr-ink": ink, "--mbr-paper": paper, color: ink, ...style } as CSSProperties}
    >
      <div className="mbr-bar" style={{ background: paper, border: `1px solid ${soft(9)}` }}>
        {brand}
        {small ? null : (
          <ul className="mbr-items">
            <li aria-hidden className="mbr-hover" style={{ width: pill.w, transform: `translateX(${pill.x}px)`, background: soft(6), opacity: over >= 0 ? 1 : 0, ...(pill.fresh ? { transitionProperty: "opacity" } : null) }} />
            {items.map((item, i) => (
              <li key={item.label} onPointerEnter={(e) => e.pointerType === "mouse" && (point(i), item.links ? show(i) : setOpen(-1))}>
                {item.links ? (
                  <button ref={(n) => void (tops.current[i] = n)} type="button" className="mbr-top" aria-expanded={open === i} aria-controls={`${id}-${i}`} onClick={(e) => (open === i && e.detail === 0 ? setOpen(-1) : (point(i), show(i)))}>
                    {item.label}
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 3.500l3 3 3-3" /></svg>
                  </button>
                ) : (
                  <a ref={(n) => void (tops.current[i] = n)} className="mbr-top" href={item.href}>{item.label}</a>
                )}
              </li>
            ))}
          </ul>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {action}
          {small ? (
            <button type="button" aria-expanded={list} aria-controls={`${id}-list`} aria-label={list ? "Close menu" : "Open menu"} onClick={() => setList(!list)} className="mbr-top" style={{ width: 44, height: 44, padding: 0, justifyContent: "center" }}>
              <svg className="mbr-lines" width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden style={{ opacity: 1, transform: "none" }}>
                <path d="M2 9h14" style={{ transform: list ? "rotate(45deg)" : "translateY(-3px)" }} />
                <path d="M2 9h14" style={{ transform: list ? "rotate(-45deg)" : "translateY(3px)" }} />
              </svg>
            </button>
          ) : null}
        </div>
      </div>

      {small ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 72, borderRadius: 22, overflow: "hidden", background: paper, boxShadow: list ? "0 24px 60px -24px rgb(0 0 0 / .3)" : "none" }}>
          <div id={`${id}-list`} className="mbr-fold" data-open={list}>
            <div>
              <div style={{ padding: 10, maxHeight: "70vh", overflowY: "auto", scrollbarWidth: "none" }}>
                {items.map((item) => (
                  <div key={item.label}>
                    {item.links ? <p style={{ margin: 0, padding: "14px 14px 4px", color: soft(64) }}>{item.label}</p> : <a className="mbr-link" href={item.href} style={{ fontWeight: 550 }}>{item.label}</a>}
                    {item.links ? <ul className="mbr-links">{item.links.map(link)}</ul> : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="mbr-panel"
          style={{
            width: box.w,
            height: box.h,
            background: paper,
            border: `1px solid ${soft(9)}`,
            boxShadow: "0 28px 70px -28px rgb(0 0 0 / .3)",
            transform: `translateX(${box.x}px) ${isOpen ? "" : "translateY(-6px) scale(.985)"}`,
            opacity: isOpen ? 1 : 0,
            visibility: isOpen ? "visible" : "hidden",
            pointerEvents: isOpen ? "auto" : "none",
            transition: box.fresh || !isOpen ? `opacity .2s, visibility .2s${isOpen ? "" : ", transform .2s"}` : `transform .42s ${EASE}, width .42s ${EASE}, height .42s ${EASE}, opacity .2s, visibility .2s`,
          }}
        >
          {items.map((item, i) =>
            item.links ? (
              <div key={item.label} id={`${id}-${i}`} ref={(n) => void (pages.current[i] = n)} className="mbr-page" inert={open !== i} style={{ opacity: open === i ? 1 : 0, transform: open === i || !isOpen ? "none" : `translateX(${i < open ? -90 : 90}px)`, ...(box.fresh ? { transition: "none" } : null) }}>
                <ul className="mbr-links" style={{ gridTemplateColumns: `repeat(${item.columns ?? 1}, minmax(250px, auto))` }}>{item.links.map(link)}</ul>
                {item.aside ? <div style={{ marginLeft: 10 }}>{item.aside}</div> : null}
              </div>
            ) : null,
          )}
        </div>
      )}
      <style href="aceternal-menubar" precedence="default">{CSS}</style>
    </nav>
  );
}
