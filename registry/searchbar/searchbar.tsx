"use client";

/*
  Searchbar: a search with several questions in one bar. One white shape slides from field to field, and one panel
  under it changes its place and size to what the field needs. On narrow screens the fields open in place.
  Self-contained: React only. The idea comes from the search on airbnb.com. This is an independent version of it.
*/

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type SearchField = {
  id: string;
  label: string;
  /** Shown while nothing is chosen. */
  placeholder: string;
  /** The answer in words. */
  value?: string;
  /** Shows a button that empties the field. */
  onClear?: () => void;
  /** What the panel shows. next opens the following field, close closes the panel. */
  panel: (go: { next: () => void; close: () => void }) => ReactNode;
  /** Width of the panel. */
  width?: number;
  /** Share of the bar. */
  grow?: number;
};

export type SearchbarProps = {
  fields: SearchField[];
  onSearch?: () => void;
  searchText?: string;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  /** Colour on the accent. */
  accentInk?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.sba{position:relative;color:var(--sba-i);font-size:15px;line-height:1.3;letter-spacing:-.01em;-webkit-tap-highlight-color:transparent;--sba-ease:cubic-bezier(.3,.95,.2,1)}
.sba *{box-sizing:border-box}
.sba-bar{position:relative;display:flex;align-items:stretch;height:68px;border-radius:34px;background:var(--sba-p);box-shadow:0 0 0 1px color-mix(in srgb,var(--sba-i) 10%,transparent),0 8px 28px -10px rgb(0 0 0/.2);transition:background-color .25s,box-shadow .25s}
.sba[data-open] .sba-bar{background:color-mix(in srgb,var(--sba-i) 8%,var(--sba-p));box-shadow:0 0 0 1px color-mix(in srgb,var(--sba-i) 8%,transparent)}
.sba-pill{position:absolute;left:0;top:0;height:100%;border-radius:34px;background:var(--sba-p);box-shadow:0 6px 24px -6px rgb(0 0 0/.28);opacity:0;pointer-events:none}
.sba-pill[data-on]{opacity:1;transition:transform .5s var(--sba-ease),width .5s var(--sba-ease),opacity .2s}
.sba-pill[data-new]{transition:opacity .2s}
.sba-field{position:relative;display:flex;min-width:0;border-radius:34px}
.sba-field::before{content:"";position:absolute;left:-.5px;top:20px;bottom:20px;width:1px;background:color-mix(in srgb,var(--sba-i) 16%,transparent);transition:opacity .15s}
.sba-field:first-child::before,.sba-field[data-on]::before,.sba-field[data-on]+.sba-field::before,.sba-field:hover::before,.sba-field:hover+.sba-field::before{opacity:0}
.sba-field::after{content:"";position:absolute;inset:0;border-radius:34px;background:color-mix(in srgb,var(--sba-i) 7%,transparent);opacity:0;transition:opacity .15s;pointer-events:none}
.sba-field:not([data-on]):hover::after{opacity:1}
.sba-ask{all:unset;box-sizing:border-box;position:relative;z-index:1;flex:1;min-width:0;padding:0 28px;display:flex;flex-direction:column;justify-content:center;cursor:pointer;border-radius:34px}
.sba-ask:focus-visible,.sba-go:focus-visible,.sba-x:focus-visible{outline:3px solid var(--sba-a);outline-offset:-3px}
.sba-ask b{font-size:13px;font-weight:600}
.sba-ask span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:color-mix(in srgb,var(--sba-i) 64%,transparent)}
.sba-ask span[data-set]{color:inherit;font-weight:500}
.sba-x{all:unset;box-sizing:border-box;position:relative;z-index:1;flex:none;width:44px;height:44px;align-self:center;margin:0 6px 0 -28px;display:grid;place-items:center;border-radius:50%;cursor:pointer}
.sba-x svg{border-radius:50%;padding:6px;width:26px;height:26px;background:color-mix(in srgb,var(--sba-i) 9%,transparent)}
.sba-go{all:unset;box-sizing:border-box;position:relative;z-index:2;flex:none;align-self:center;margin:0 10px;height:48px;border-radius:24px;display:flex;align-items:center;overflow:hidden;cursor:pointer;background:var(--sba-a);color:var(--sba-ai);font-weight:600;font-size:16px;white-space:nowrap;transition:width .45s var(--sba-ease),filter .15s,scale .2s}
.sba-go:hover{filter:brightness(1.08)}
.sba-go:active{scale:.96}
.sba-go svg{flex:none;margin:0 10px 0 14px}
.sba-panel{position:absolute;left:0;top:calc(100% + 12px);z-index:20;border-radius:32px;background:var(--sba-p);box-shadow:0 0 0 1px color-mix(in srgb,var(--sba-i) 8%,transparent),0 20px 50px -14px rgb(0 0 0/.3);overflow:hidden;visibility:hidden;opacity:0;scale:.96 .9;transform-origin:var(--sba-from,50%) 0;transition:opacity .16s,scale .25s,visibility 0s .2s}
.sba-panel[data-on]{visibility:visible;opacity:1;scale:1;transition:transform .5s var(--sba-ease),width .5s var(--sba-ease),height .5s var(--sba-ease),opacity .18s,scale .4s var(--sba-ease)}
.sba-panel[data-new]{transition:opacity .18s,scale .4s var(--sba-ease)}
.sba-in{position:absolute;left:0;top:0;animation:sba-in .4s var(--sba-ease) both}
@keyframes sba-in{from{opacity:0;transform:translateX(calc(var(--sba-way,0)*36px))}}
.sba[data-narrow] .sba-bar{flex-direction:column;height:auto;border-radius:30px;padding:8px;gap:4px}
.sba[data-narrow] .sba-field{flex-direction:column;border-radius:24px;transition:background-color .25s,box-shadow .25s;width:100%!important}
.sba[data-narrow] .sba-field[data-on]{background:var(--sba-p);box-shadow:0 6px 24px -8px rgb(0 0 0/.25)}
.sba[data-narrow] .sba-field::before{left:20px;right:20px;top:-2.500px;bottom:auto;width:auto;height:1px}
.sba[data-narrow] .sba-field::after{border-radius:24px}
.sba[data-narrow] .sba-ask{flex:none;height:60px;padding:0 20px;border-radius:24px}
.sba[data-narrow] .sba-x{position:absolute;right:6px;top:8px;margin:0}
.sba[data-narrow] .sba-go{margin:4px 0 0;width:100%!important;height:52px;border-radius:26px;justify-content:center}
.sba-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--sba-ease),visibility 0s .45s;visibility:hidden}
.sba-fold[data-on]{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .45s var(--sba-ease)}
.sba-fold>div{min-height:0;overflow:hidden}
@media(prefers-reduced-motion:reduce){.sba *,.sba-in{transition-duration:.01s!important;transition-delay:0s!important;animation:none!important}}
`;
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Searchbar({ fields, onSearch, searchText = "Search", label = "Search", ink = "#0c0c0e", paper = "#ffffff", accent = "#1f3bff", accentInk = "#ffffff", className, style }: SearchbarProps) {
  const [open, setOpen] = useState<string | null>(null);
  const [way, setWay] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const was = useRef<string | null>(null);
  const uid = useId();
  const index = fields.findIndex((f) => f.id === open);
  const current = fields[index];

  const go = (id: string | null) => {
    const to = fields.findIndex((f) => f.id === id);
    setWay(index < 0 || to < 0 ? 0 : Math.sign(to - index));
    setOpen(id);
  };
  const ask = (i: number) => root.current!.querySelectorAll<HTMLElement>(".sba-ask")[i];
  const close = () => {
    const i = index;
    go(null);
    if (root.current!.contains(document.activeElement)) ask(i)?.focus({ preventScroll: true });
  };
  const next = () => {
    const f = fields[index + 1];
    if (!f) return close();
    go(f.id);
    ask(index + 1)?.focus({ preventScroll: true });
  };

  useLayout(() => {
    const el = root.current!;
    const size = new ResizeObserver(() => setNarrow(el.clientWidth < 640));
    setNarrow(el.clientWidth < 640);
    size.observe(el);
    return () => size.disconnect();
  }, []);

  // The shape in the bar and the panel go to the open field.
  useLayout(() => {
    const el = root.current!;
    const button = el.querySelector<HTMLElement>(".sba-go")!;
    const text = button.querySelector<HTMLElement>("span")!;
    button.style.width = narrow ? "" : `${open ? 44 + text.offsetWidth + 20 : 48}px`;
    if (narrow || !open) {
      was.current = null;
      return;
    }
    const inner = panel.current!.querySelector<HTMLElement>(".sba-in")!;
    const fresh = was.current === null;
    was.current = open;
    const place = (jump: boolean) => {
      const W = el.clientWidth;
      const all = [...el.querySelectorAll<HTMLElement>(".sba-field")];
      // The search button grows; use the widths the fields will have when it is done.
      const rest = W - (44 + text.offsetWidth + 20) - 20;
      const shares = fields.map((f) => f.grow ?? 1);
      const sum = shares.reduce((a, b) => a + b, 0);
      const left = (shares.slice(0, index).reduce((a, b) => a + b, 0) / sum) * rest;
      const width = (shares[index]! / sum) * rest;
      const last = index === all.length - 1;
      const w = Math.min(W, current?.width ?? 400);
      const x = index === 0 ? 0 : last ? W - w : Math.min(W - w, Math.max(0, left + width / 2 - w / 2));
      for (const n of [pill.current!, panel.current!]) n.toggleAttribute("data-new", jump);
      Object.assign(pill.current!.style, { transform: `translateX(${left}px)`, width: `${last ? W - left : width}px` });
      inner.style.width = `${w}px`;
      Object.assign(panel.current!.style, { transform: `translateX(${x}px)`, width: `${w}px`, height: `${inner.offsetHeight}px` });
      panel.current!.style.setProperty("--sba-from", `${left + width / 2 - x}px`);
      if (jump) {
        void panel.current!.offsetWidth;
        for (const n of [pill.current!, panel.current!]) n.removeAttribute("data-new");
      }
    };
    place(fresh);
    const size = new ResizeObserver(() => place(false));
    size.observe(inner);
    size.observe(el);
    return () => size.disconnect();
  }, [open, narrow, index, fields.length]);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!root.current!.contains(e.target as Node)) setOpen(null);
    };
    addEventListener("pointerdown", away, true);
    addEventListener("focusin", away);
    return () => {
      removeEventListener("pointerdown", away, true);
      removeEventListener("focusin", away);
    };
  }, [open]);

  const id = (f: SearchField) => `${uid}-${f.id}`;
  return (
    <div
      ref={root}
      role="search"
      aria-label={label}
      className={`sba ${className ?? ""}`}
      data-open={open ? "" : undefined}
      data-narrow={narrow ? "" : undefined}
      style={{ "--sba-i": ink, "--sba-p": paper, "--sba-a": accent, "--sba-ai": accentInk, ...style } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <style href="aceternal-searchbar" precedence="default">
        {CSS}
      </style>
      <div className="sba-bar">
        {narrow ? null : <div ref={pill} className="sba-pill" data-on={open ? "" : undefined} />}
        {fields.map((f, i) => (
          <div key={f.id} className="sba-field" data-on={open === f.id ? "" : undefined} style={{ flex: narrow ? "none" : `${f.grow ?? 1} 1 0` }}>
            <button
              type="button"
              className="sba-ask"
              aria-expanded={open === f.id}
              aria-controls={open === f.id || narrow ? id(f) : undefined}
              onClick={(e) => {
                if (open === f.id) return close();
                go(f.id);
                // From the keyboard, go on inside the panel.
                if (e.detail === 0 && !narrow) requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("button:not([disabled]),input,a")?.focus({ preventScroll: true }));
              }}
            >
              <b>{f.label}</b>
              <span data-set={f.value ? "" : undefined}>{f.value || f.placeholder}</span>
            </button>
            {f.onClear && f.value && (open === f.id || narrow) ? (
              <button
                type="button"
                className="sba-x"
                aria-label={`Clear ${f.label}`}
                onClick={() => {
                  f.onClear!();
                  ask(i)?.focus({ preventScroll: true });
                }}
              >
                <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M2 2l10 10M12 2L2 12" />
                </svg>
              </button>
            ) : null}
            {narrow ? (
              <div className="sba-fold" id={id(f)} role="region" aria-label={f.label} data-on={open === f.id ? "" : undefined}>
                <div>{f.panel({ next, close })}</div>
              </div>
            ) : null}
          </div>
        ))}
        <button
          type="button"
          className="sba-go"
          aria-label={searchText}
          onClick={() => {
            go(null);
            onSearch?.();
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" aria-hidden="true">
            <path d="M8.500 2.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12M13 13l4.500 4.500" />
          </svg>
          <span>{searchText}</span>
        </button>
      </div>
      {narrow ? null : (
        <div ref={panel} className="sba-panel" role="region" aria-label={current?.label} id={current ? id(current) : undefined} data-on={open ? "" : undefined}>
          <div key={open ?? "none"} className="sba-in" style={{ "--sba-way": way } as CSSProperties}>
            {current?.panel({ next, close })}
          </div>
        </div>
      )}
    </div>
  );
}
