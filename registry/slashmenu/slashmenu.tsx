"use client";

/**
 * SlashMenu: a page of blocks. Type / and choose what the line should be, or write # and - as you go.
 *
 * The idea comes from the editor in Notion. This is an independent version of it.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

export type BlockKind = "text" | "title" | "heading" | "todo" | "bullet" | "number" | "quote" | "note" | "line";
export type Block = { id: string; kind: BlockKind; text: string; /** Only for to-dos. */ done?: boolean };

export type SlashMenuProps = {
  value: Block[];
  onChange: (blocks: Block[]) => void;
  /** What can be chosen, in this order. */
  kinds?: BlockKind[];
  /** Shown in an empty line you are in. */
  hint?: string;
  /** Name for screen readers. */
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.slm{box-sizing:border-box;width:100%;color:var(--slm-i);background:var(--slm-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.slm *{box-sizing:border-box}
.slm p,.slm ul,.slm ol{margin:0;padding:0;list-style:none}
:where(.slm) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.slm :focus-visible{outline:3px solid var(--slm-i);outline-offset:2px}
.slm{position:relative}.slm-b{position:relative;display:flex;gap:10px;align-items:flex-start;padding:4px 0}.slm-b textarea{flex:1;min-width:0;display:block;border:0;margin:0;padding:0;background:none;color:inherit;font:inherit;letter-spacing:inherit;resize:none;overflow:hidden;outline:none!important;caret-color:var(--slm-a);font-size:17px;line-height:1.55}.slm-b textarea::placeholder{color:color-mix(in srgb,var(--slm-i) 52%,var(--slm-p))}
.slm-b[data-k=title]{padding:14px 0 4px}.slm-b[data-k=title] textarea{font-size:32px;font-weight:700;letter-spacing:-.04em;line-height:1.15}.slm-b[data-k=heading]{padding:12px 0 2px}.slm-b[data-k=heading] textarea{font-size:22px;font-weight:650;letter-spacing:-.03em;line-height:1.25}
.slm-b[data-k=quote]{margin:6px 0}.slm-b[data-k=quote]::before{content:"";align-self:stretch;width:3.500px;border-radius:2px;background:var(--slm-i);margin-right:6px}.slm-b[data-k=quote] textarea{font-size:19px;font-weight:500}
.slm-b[data-k=note]{margin:6px 0;padding:14px 16px;border-radius:16px;background:color-mix(in srgb,var(--slm-a) 12%,var(--slm-p))}.slm-b[data-k=note]>svg{flex:none;margin-top:2px;color:var(--slm-a)}
.slm-b[data-done] textarea{text-decoration:line-through;text-decoration-thickness:1.500px;color:color-mix(in srgb,var(--slm-i) 60%,var(--slm-p))}
.slm-m{flex:none;width:24px;text-align:center;font-size:17px;line-height:1.55;font-weight:600;font-variant-numeric:tabular-nums}.slm-c{position:relative;flex:none;width:24px;height:24px;margin-top:1px;padding:0;border:2px solid color-mix(in srgb,var(--slm-i) 45%,var(--slm-p));border-radius:8px;background:none;cursor:pointer;display:grid;place-items:center;transition:background .15s,border-color .15s}.slm-c::after{content:"";position:absolute;inset:-12px}.slm-c[aria-checked=true]{background:var(--slm-a);border-color:var(--slm-a);color:#fff}.slm-c svg{stroke-dasharray:22;stroke-dashoffset:22;transition:stroke-dashoffset .25s}.slm-c[aria-checked=true] svg{stroke-dashoffset:0}
.slm-l{flex:1;border:0;padding:0;height:26px;background:none;cursor:pointer;display:grid;align-items:center;border-radius:8px}.slm-l::before{content:"";height:2px;border-radius:1px;background:color-mix(in srgb,var(--slm-i) 18%,var(--slm-p))}
.slm-p{position:absolute;z-index:5;left:0;width:min(320px,100%);max-height:318px;overflow-y:auto;scrollbar-width:none;padding:7px;border-radius:20px;background:var(--slm-p);box-shadow:0 0 0 1px color-mix(in srgb,var(--slm-i) 11%,transparent),0 16px 44px #0000002e;animation:slm-in .2s cubic-bezier(.2,.9,.2,1);transform-origin:20px var(--o)}.slm-p::-webkit-scrollbar{display:none}@keyframes slm-in{from{opacity:0;transform:scale(.95)}}
.slm-p button{display:flex;align-items:center;gap:13px;width:100%;padding:7px;border:0;border-radius:14px;background:none;text-align:left;cursor:pointer;scroll-margin:7px}.slm-p button[aria-selected=true]{background:color-mix(in srgb,var(--slm-i) 8%,var(--slm-p))}.slm-p i{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:11px;background:var(--slm-p);box-shadow:inset 0 0 0 1.500px color-mix(in srgb,var(--slm-i) 14%,var(--slm-p))}.slm-p b{display:block;font-weight:600;font-size:16px}.slm-p span span{display:block;font-size:15px;color:color-mix(in srgb,var(--slm-i) 66%,var(--slm-p))}.slm-p p{padding:12px 10px}
@media (prefers-reduced-motion:reduce){.slm,.slm *{transition:none!important;animation:none!important}}
`;

const S = ({ children }: { children: ReactNode }) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.100" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>;
const KIND: Record<BlockKind, { name: string; what: string; find: string; mark?: string; icon: ReactNode }> = {
  text: { name: "Text", what: "Just write", find: "plain paragraph", icon: <S><path d="M5 6h14M12 6v13" /></S> },
  title: { name: "Title", what: "A large heading", find: "h1 big heading", mark: "#", icon: <S><path d="M4 5v14M13 5v14M4 12h9M17 11l3-2v10" /></S> },
  heading: { name: "Heading", what: "A smaller one", find: "h2 subtitle", mark: "##", icon: <S><path d="M4 5v14M12 5v14M4 12h8M16 11.500c0-3 5-3 5 0 0 2.500-5 4-5 7.500h5" /></S> },
  todo: { name: "To-do", what: "Something to tick off", find: "task checkbox check", mark: "[]", icon: <S><rect x="3.500" y="3.500" width="17" height="17" rx="5" /><path d="M8 12.500l3 3 5.500-6.500" /></S> },
  bullet: { name: "List", what: "With dots", find: "bullet points unordered", mark: "-", icon: <S><path d="M10 6h11M10 12h11M10 18h11" /><path d="M4.500 6v.01M4.500 12v.01M4.500 18v.01" strokeWidth="3.600" /></S> },
  number: { name: "Numbered list", what: "One after the other", find: "ordered steps", mark: "1.", icon: <S><path d="M11 6h10M11 12h10M11 18h10M4 4.500L5.500 3.500V9M3.500 14.500c0-2 3.500-2 3.500 0 0 1.500-3.500 2.500-3.500 5H7" /></S> },
  quote: { name: "Quote", what: "What somebody said", find: "citation", mark: ">", icon: <S><path d="M4 5v14M9 8h11M9 12h11M9 16h7" /></S> },
  note: { name: "Note", what: "Stands out from the rest", find: "callout info tip box", icon: <S><rect x="3" y="4" width="18" height="16" rx="5" /><path d="M8 10h8M8 14h5" /></S> },
  line: { name: "Line", what: "Splits the page", find: "divider rule separator", mark: "---", icon: <S><path d="M3 12h18" /><path d="M6 6h12M6 18h12" strokeOpacity=".35" /></S> },
};
const ALL = Object.keys(KIND) as BlockKind[];
let count = 0;
const fresh = () => `b${Date.now().toString(36)}${count++}`;

export function SlashMenu({ value, onChange, kinds = ALL, hint = "Write, or press / to choose", label = "Page", ink = "#111113", paper = "#ffffff", accent = "#2f5bff", className, style }: SlashMenuProps) {
  const root = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<{ id: string; from: number; pick: number; y: number; up: boolean } | null>(null);
  const [here, setHere] = useState<string | null>(null);
  const next = useRef<{ id: string; at: number } | null>(null);
  const field = (id: string) => root.current?.querySelector<HTMLElement>(`[data-id="${quoted(id)}"]`);
  // Every line is as tall as its text, and the cursor goes where the last key sent it.
  useLayoutEffect(() => {
    const fit = () => root.current?.querySelectorAll("textarea").forEach((t) => { t.style.height = "0"; t.style.height = `${t.scrollHeight}px`; });
    fit();
    const n = next.current;
    next.current = null;
    if (n) { const el = field(n.id); el?.focus(); if (el instanceof HTMLTextAreaElement) el.setSelectionRange(n.at, n.at); }
  });
  useEffect(() => { let w = 0; const o = new ResizeObserver(([e]) => { if (e!.contentRect.width === w) return; w = e!.contentRect.width; root.current?.querySelectorAll("textarea").forEach((t) => { t.style.height = "0"; t.style.height = `${t.scrollHeight}px`; }); }); o.observe(root.current!); return () => o.disconnect(); }, []);
  const block = menu && value.find((b) => b.id === menu.id), asked = block ? (block.text.slice(menu!.from + 1).match(/^\S*/)?.[0] ?? "").toLowerCase() : "";
  const found = kinds.filter((k) => `${KIND[k].name} ${KIND[k].find}`.toLowerCase().includes(asked)).sort((a, b) => Number(KIND[b].name.toLowerCase().startsWith(asked)) - Number(KIND[a].name.toLowerCase().startsWith(asked)));
  const pick = Math.min(menu?.pick ?? 0, Math.max(0, found.length - 1));
  useEffect(() => { root.current?.querySelector('.slm-p [aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [pick, menu?.id]);
  const put = (id: string, b: Partial<Block>) => onChange(value.map((x) => (x.id === id ? { ...x, ...b } : x)));
  const turn = (b: Block, kind: BlockKind, text: string, at: number) => {
    setMenu(null);
    if (kind !== "line") { next.current = { id: b.id, at }; return put(b.id, { kind, text, done: false }); }
    const after = { id: fresh(), kind: "text" as const, text };
    next.current = { id: after.id, at: 0 };
    onChange(value.flatMap((x) => (x.id === b.id ? [{ id: b.id, kind: "line" as const, text: "" }, after] : [x])));
  };
  const choose = (k: BlockKind) => { if (menu && block) turn(block, k, block.text.slice(0, menu.from) + block.text.slice(menu.from + 1 + asked.length), menu.from); };
  const type = (b: Block, t: string, at: number) => {
    const mark = b.kind === "text" && t.length > b.text.length ? kinds.find((k) => KIND[k].mark && (t.startsWith(`${KIND[k].mark} `) || (k === "line" && t === "---"))) : undefined;
    if (mark) return turn(b, mark, mark === "line" ? "" : t.slice(KIND[mark].mark!.length + 1), 0);
    if (t.length === b.text.length + 1 && t[at - 1] === "/" && (at === 1 || /\s/.test(t[at - 2]!))) {
      const el = field(b.id)!, r = el.getBoundingClientRect(), o = root.current!.getBoundingClientRect(), up = r.bottom + 330 > innerHeight && r.top > 330;
      setMenu({ id: b.id, from: at - 1, pick: 0, y: up ? o.bottom - r.top + 8 : r.bottom - o.top + 8, up });
    } else if (menu && (at <= menu.from || t[menu.from] !== "/" || /\s/.test(t.slice(menu.from, at)))) setMenu(null);
    put(b.id, { text: t });
  };
  const keys = (e: KeyboardEvent<HTMLElement>, b: Block, i: number) => {
    if (e.nativeEvent.isComposing) return;
    if (menu) {
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (d && found.length) { e.preventDefault(); return setMenu({ ...menu, pick: (pick + d + found.length) % found.length }); }
      if ((e.key === "Enter" || e.key === "Tab") && found.length) { e.preventDefault(); return choose(found[pick]!); }
      if (e.key === "Escape") { e.preventDefault(); return setMenu(null); }
    }
    const el = e.currentTarget, area = el instanceof HTMLTextAreaElement ? el : null, a = area?.selectionStart ?? 0, z = area?.selectionEnd ?? 0;
    const same = b.kind === "todo" || b.kind === "bullet" || b.kind === "number";
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (same && !b.text) return put(b.id, { kind: "text" });
      const n: Block = { id: fresh(), kind: same ? b.kind : "text", text: b.text.slice(z) };
      next.current = { id: n.id, at: 0 };
      onChange(value.flatMap((x) => (x.id === b.id ? [{ ...x, text: x.text.slice(0, a) }, n] : [x])));
    } else if ((e.key === "Backspace" || (e.key === "Delete" && !area)) && a === 0 && z === 0) {
      if (b.kind !== "text" && b.kind !== "line") { e.preventDefault(); next.current = { id: b.id, at: 0 }; return put(b.id, { kind: "text", done: false }); }
      const p = value[i - 1];
      if (b.kind === "line") { e.preventDefault(); const to = p ?? value[i + 1]; if (to) next.current = { id: to.id, at: to.text.length }; return onChange(value.length > 1 ? value.filter((x) => x.id !== b.id) : [{ ...b, kind: "text" }]); }
      if (!p) return;
      e.preventDefault();
      if (p.kind === "line") { next.current = { id: b.id, at: 0 }; return onChange(value.filter((x) => x.id !== p.id)); }
      next.current = { id: p.id, at: p.text.length };
      onChange(value.flatMap((x) => (x.id === p.id ? [{ ...p, text: p.text + b.text }] : x.id === b.id ? [] : [x])));
    } else if ((e.key === "ArrowUp" && !b.text.slice(0, a).includes("\n")) || (e.key === "ArrowDown" && !b.text.slice(z).includes("\n"))) {
      if (e.shiftKey) return;
      const up = e.key === "ArrowUp", to = value[i + (up ? -1 : 1)];
      // In a long line that wraps, the arrow first moves inside it.
      if (area && (up ? a > 0 : z < b.text.length) && area.offsetHeight > parseFloat(getComputedStyle(area).lineHeight) * 1.5) return;
      if (to) { e.preventDefault(); const x = field(to.id); x?.focus(); if (x instanceof HTMLTextAreaElement) { const n = Math.min(a, to.text.length); x.setSelectionRange(n, n); } }
    }
  };
  let nth = 0;
  return (
    <div ref={root} role="group" aria-label={label} className={`slm${className ? ` ${className}` : ""}`} style={{ "--slm-i": ink, "--slm-p": paper, "--slm-a": accent, ...style } as CSSProperties} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setHere(null); setMenu(null); } }}>
      <style href="aceternal-slashmenu" precedence="default">{CSS}</style>
      {value.map((b, i) => {
        nth = b.kind === "number" ? nth + 1 : 0;
        return (
          <div key={b.id} className="slm-b" data-k={b.kind} data-done={b.done ? "" : undefined}>
            {b.kind === "todo" ? <button type="button" className="slm-c" role="checkbox" aria-checked={!!b.done} aria-label={b.text || "To-do"} onClick={() => put(b.id, { done: !b.done })}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 7.500l3.500 3.500L12 3.500" /></svg></button> : null}
            {b.kind === "bullet" ? <span className="slm-m" aria-hidden>•</span> : b.kind === "number" ? <span className="slm-m">{nth}.</span> : null}
            {b.kind === "note" ? KIND.note.icon : null}
            {b.kind === "line" ? <button type="button" className="slm-l" data-id={b.id} aria-label="Line, press Delete to remove it" onKeyDown={(e) => keys(e, b, i)} onFocus={() => setHere(b.id)} />
              : <textarea rows={1} data-id={b.id} value={b.text} aria-label={KIND[b.kind].name} placeholder={b.kind !== "text" ? KIND[b.kind].name : here === b.id || value.length === 1 ? hint : ""} aria-haspopup="listbox" aria-controls={menu?.id === b.id ? "slm-menu" : undefined} aria-activedescendant={menu?.id === b.id && found.length ? `slm-${found[pick]}` : undefined} onChange={(e) => type(b, e.target.value.replace(/\r/g, ""), e.target.selectionStart)} onKeyDown={(e) => keys(e, b, i)} onFocus={() => setHere(b.id)} />}
          </div>
        );
      })}
      {menu ? <div className="slm-p" id="slm-menu" role="listbox" aria-label="Kinds of line" style={{ [menu.up ? "bottom" : "top"]: menu.y, "--o": menu.up ? "100%" : "0%" } as CSSProperties} onPointerDown={(e) => { if (e.pointerType === "mouse") e.preventDefault(); }}>
        {found.length ? found.map((k, i) => <button key={k} type="button" role="option" id={`slm-${k}`} tabIndex={-1} aria-selected={i === pick} onPointerMove={() => { if (i !== pick) setMenu({ ...menu, pick: i }); }} onClick={() => choose(k)}><i>{KIND[k].icon}</i><span><b>{KIND[k].name}</b><span>{KIND[k].what}</span></span></button>) : <p>Nothing called “{asked}”</p>}
      </div> : null}
    </div>
  );
}
function quoted(s: string) { return s.replace(/["\\]/g, "\\$&"); }
