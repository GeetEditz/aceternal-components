"use client";

/*
  Finder: a search button that is also the search box and the results. It is one surface: it opens where it stands,
  grows and shrinks with what it finds, and folds back into the button. Self-contained: React only.
*/

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type FinderItem = { id: string; label: string; note?: string; icon?: ReactNode; keywords?: string };

export type FinderProps = {
  items: FinderItem[];
  onSelect?: (item: FinderItem) => void;
  label?: string;
  placeholder?: string;
  /** Shown when nothing matches. */
  empty?: string;
  /** Most results at one time. */
  limit?: number;
  /** Key that opens it together with Ctrl or Cmd. Leave empty for none. */
  hotkey?: string;
  /** Width when closed and when open, in pixels. */
  width?: [number, number];
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const ROW = 52;
const CSS = `
.fnd{position:relative;height:48px;max-width:100%;font-size:16px}
.fnd-box{position:absolute;left:50%;top:0;translate:-50% 0;max-width:calc(100vw - 32px);overflow:hidden;z-index:30;box-sizing:border-box;transition:width .5s cubic-bezier(.22,1.12,.3,1),height .42s cubic-bezier(.22,1.05,.3,1),border-radius .4s,box-shadow .4s}
.fnd-top{position:relative;display:flex;align-items:center;gap:11px;height:48px;padding:0 16px}
.fnd-top svg{flex:none}
.fnd input{flex:1;min-width:0;height:46px;border:0;padding:0;background:none;color:inherit;font:inherit;outline:0;cursor:pointer}
.fnd[data-open=true] input{cursor:text}
.fnd input::placeholder{color:inherit;opacity:.62}
.fnd kbd{font:inherit;font-size:13px;opacity:.6;white-space:nowrap;transition:opacity .2s}
.fnd-list{position:relative;margin:0;padding:6px;list-style:none;transition:opacity .25s}
.fnd[data-open=false] .fnd-list{opacity:0}
.fnd-list li{position:absolute;left:6px;right:6px;top:6px;height:52px;box-sizing:border-box;padding:0 12px;display:flex;align-items:center;gap:12px;cursor:pointer;border-radius:12px;transition:transform .4s cubic-bezier(.22,1.05,.3,1),opacity .22s}
.fnd-mark{position:absolute;left:6px;right:6px;top:6px;height:52px;border-radius:12px;transition:transform .28s cubic-bezier(.22,1.1,.3,1),opacity .2s}
.fnd mark{background:none;color:inherit;font-weight:650}
@media(prefers-reduced-motion:reduce){.fnd *{transition:none!important}}
`;

/* Finds the letters of the query in order. Whole pieces and beginnings of words count for more. */
function match(text: string, query: string): { score: number; hits: Set<number> } | null {
  const [t, q] = [text.toLowerCase(), query.toLowerCase().trim()];
  const hits = new Set<number>();
  if (!q) return { score: 0, hits };
  const whole = t.indexOf(q);
  if (whole >= 0) {
    for (let i = 0; i < q.length; i++) hits.add(whole + i);
    return { score: 100 - whole + (whole === 0 || t[whole - 1] === " " ? 60 : 0), hits };
  }
  let at = -1;
  let score = 0;
  for (const c of q.replace(/\s/g, "")) {
    const next = t.indexOf(c, at + 1);
    if (next < 0) return null;
    score += next === at + 1 ? 6 : t[next - 1] === " " ? 5 : -1;
    hits.add(next);
    at = next;
  }
  return score > 0 ? { score, hits } : null;
}

export function Finder({ items, onSelect, label = "Search", placeholder = "Search or jump to", empty = "Nothing found", limit = 5, hotkey = "k", width = [220, 440], ink = "#111113", paper = "#ffffff", className, style }: FinderProps) {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [mac, setMac] = useState(false);

  const found = items
    .map((item, order) => {
      const m = match(item.label, query);
      const other = !m && item.keywords ? match(item.keywords, query) : null;
      return m ? { item, order, score: m.score, hits: m.hits } : other && other.score > 40 ? { item, order, score: other.score / 4, hits: new Set<number>() } : null;
    })
    .filter((r) => r !== null)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit);
  const place = new Map(found.map((r, i) => [r.item.id, i]));
  const height = open ? 48 + 13 + Math.max(1, found.length) * ROW : 48;

  const close = () => {
    setOpen(false);
    setQuery("");
    setAt(0);
    input.current?.blur();
  };
  const take = (item?: FinderItem) => {
    if (!item) return;
    onSelect?.(item);
    close();
  };
  useLayoutEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.userAgent)), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (hotkey && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === hotkey) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", away);
    };
  }, [hotkey]);

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  return (
    <div ref={root} className={`fnd ${className ?? ""}`} data-open={open} style={{ width: width[0], color: ink, ...style }}>
      <div className="fnd-box" onClick={() => input.current?.focus()} style={{ width: width[open ? 1 : 0], height, background: paper, border: `1px solid ${soft(open ? 10 : 16)}`, borderRadius: open ? 18 : 24, boxShadow: open ? "0 24px 60px -20px rgb(0 0 0 / .28)" : "0 1px 2px rgb(0 0 0 / .05)" }}>
        <div className="fnd-top">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden><circle cx="8" cy="8" r="5" /><path d="M12 12l3.500 3.500" /></svg>
          <input
            ref={input}
            role="combobox"
            aria-label={label}
            aria-expanded={open}
            aria-controls={id}
            aria-activedescendant={open && found[at] ? `${id}-${found[at].item.id}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            placeholder={open ? placeholder : label}
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setAt(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
              if (e.key === "Tab") setOpen(false);
              if (e.key === "Enter") take(found[at]?.item);
              const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
              if (!by || !found.length) return;
              e.preventDefault();
              setAt((at + by + found.length) % found.length);
            }}
          />
          {hotkey ? <kbd aria-hidden>{open ? "Esc" : `${mac ? "⌘" : "Ctrl "}${hotkey.toUpperCase()}`}</kbd> : null}
        </div>
        <ul id={id} role="listbox" aria-label={label} className="fnd-list" style={{ borderTop: `1px solid ${soft(9)}` }}>
          <li aria-hidden className="fnd-mark" style={{ background: soft(6), transform: `translateY(${at * ROW}px)`, opacity: found.length ? 1 : 0 }} />
          {items.map((item) => {
            const i = place.get(item.id);
            const hits = i === undefined ? null : found[i]!.hits;
            return (
              <li key={item.id} id={`${id}-${item.id}`} role="option" aria-selected={i === at} aria-hidden={i === undefined || !open} onPointerMove={() => i !== undefined && i !== at && setAt(i)} onClick={(e) => (e.stopPropagation(), take(item))} style={{ transform: `translateY(${(i ?? 0) * ROW}px)`, opacity: i === undefined ? 0 : 1, pointerEvents: i === undefined || !open ? "none" : "auto" }}>
                {item.icon ? <span aria-hidden style={{ display: "grid", flex: "none", color: soft(66) }}>{item.icon}</span> : null}
                <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{hits?.size ? [...item.label].map((c, k) => (hits.has(k) ? <mark key={k}>{c}</mark> : <span key={k}>{c}</span>)) : item.label}</span>
                {item.note ? <span style={{ fontSize: 14, color: soft(62), whiteSpace: "nowrap" }}>{item.note}</span> : null}
              </li>
            );
          })}
          <li role="presentation" style={{ opacity: found.length ? 0 : 1, pointerEvents: "none", color: soft(66) }}>{found.length ? "" : empty}</li>
        </ul>
      </div>
      <style href="aceternal-finder" precedence="default">{CSS}</style>
    </div>
  );
}
