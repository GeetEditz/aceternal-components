"use client";

/*
  Filters: a filter bar without a menu. A filter opens in place, inside its own pill, and the results close ranks
  behind it. Every option says how many it would leave. Self-contained: React only.
*/

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type FilterGroup = { id: string; title: string; options: { id: string; label: string }[] };
export type FilterItem = { id: string; /** For every group: the option or options that apply. */ is: Record<string, string | string[]> };

export type FiltersProps<T extends FilterItem> = {
  groups: FilterGroup[];
  items: T[];
  children: (item: T) => ReactNode;
  defaultPicked?: Record<string, string[]>;
  onChange?: (picked: Record<string, string[]>, items: T[]) => void;
  /** What the results are called: one and many. */
  words?: [string, string];
  /** Smallest width of a result in pixels. */
  min?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  accentInk?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.06,.3,1)";
const CSS = `
.flt{width:100%;font-size:16px;line-height:1.35}
.flt button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.flt button:focus-visible{outline:2.5px solid var(--flt-ring);outline-offset:-2px}
.flt-bar{display:flex;flex-wrap:wrap;gap:8px}
.flt-pill{position:relative;max-width:100%;box-sizing:border-box;padding:4px}
.flt-pill[data-open=true]{z-index:1}
.flt-back{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:24px}
.flt-in{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:4px}
.flt-head{height:40px;padding:0 14px!important;border-radius:20px;display:flex;align-items:center;gap:8px;font-weight:550!important;max-width:100%;white-space:nowrap}
.flt-head>span{overflow:hidden;text-overflow:ellipsis}
.flt-head svg{flex:none;transition:rotate .35s ${EASE}}
.flt-pill[data-open=true] .flt-head svg{rotate:45deg}
.flt-opt{height:40px;padding:0 13px!important;border-radius:20px;display:flex;align-items:center;gap:7px;white-space:nowrap;animation:flt-in .34s ${EASE} backwards;transition:background-color .2s,color .2s}
.flt-opt:disabled{cursor:default;opacity:.42}
.flt-opt small{font-size:14px;font-variant-numeric:tabular-nums;opacity:.72}
@keyframes flt-in{from{opacity:0;transform:translateX(-14px)}}
.flt-sum{display:flex;align-items:center;gap:6px;min-height:44px;margin:18px 0 10px;font-weight:550}
.flt-sum>span:first-child{display:inline-block;overflow:hidden}
.flt-sum b{display:inline-block;font-weight:inherit;font-variant-numeric:tabular-nums;animation:flt-roll .32s ${EASE}}
@keyframes flt-roll{from{transform:translateY(calc(var(--flt-way)*1.3em))}}
.flt-all{height:44px;padding:0 10px!important;border-radius:12px;text-decoration:underline;text-underline-offset:4px;font-weight:400!important}
.flt-grid{position:relative;display:grid;gap:10px;margin:0;padding:0;list-style:none}
.flt-gone{position:absolute;inset:0;pointer-events:none}
@media(prefers-reduced-motion:reduce){.flt *{animation:none!important;transition:none!important}}
`;

export function Filters<T extends FilterItem>({ groups, items, children, defaultPicked = {}, onChange, words = ["result", "results"], min = 240, ink = "#111113", paper = "#ffffff", accent = "#1d3bff", accentInk = "#ffffff", className, style }: FiltersProps<T>) {
  const root = useRef<HTMLDivElement>(null);
  const gone = useRef<HTMLDivElement>(null);
  const old = useRef<{ box: Map<string, DOMRect>; node: Map<string, Node>; high: number } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<string, string[]>>(defaultPicked);
  const [way, setWay] = useState(1);

  const fits = (t: T, p: Record<string, string[]>, skip?: string) => groups.every((g) => g.id === skip || !p[g.id]?.length || p[g.id]!.some((o) => [t.is[g.id] ?? []].flat().includes(o)));
  const shown = items.filter((t) => fits(t, picked));
  const any = groups.some((g) => picked[g.id]?.length);

  const look = () => {
    const box = new Map<string, DOMRect>();
    const node = new Map<string, Node>();
    root.current?.querySelectorAll<HTMLElement>("[data-flip]").forEach((n) => {
      box.set(n.dataset.flip!, n.getBoundingClientRect());
      if (n.dataset.flip!.startsWith("i:")) node.set(n.dataset.flip!, n);
    });
    old.current = { box, node, high: root.current?.querySelector(".flt-grid")?.clientHeight ?? 0 };
  };
  const choose = (next: Record<string, string[]>) => {
    look();
    const list = items.filter((t) => fits(t, next));
    setWay(list.length >= shown.length ? 1 : -1);
    setPicked(next);
    onChange?.(next, list);
  };
  const toggle = (g: string, o: string) => {
    const now = picked[g] ?? [];
    choose({ ...picked, [g]: now.includes(o) ? now.filter((x) => x !== o) : [...now, o] });
  };

  useLayoutEffect(() => {
    const was = old.current;
    old.current = null;
    if (!was || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const now = new Set<string>();
    root.current?.querySelectorAll<HTMLElement>("[data-flip]").forEach((n) => {
      const id = n.dataset.flip!;
      now.add(id);
      n.getAnimations().forEach((a) => a.cancel());
      const [a, b] = [was.box.get(id), n.getBoundingClientRect()];
      if (!a) return void n.animate([{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 300, delay: 90, easing: EASE, fill: "backwards" });
      if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 0.5) n.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], { duration: 460, easing: EASE });
      // The pill itself grows or shrinks from the size it had.
      if (id.startsWith("g:") && Math.abs(a.width - b.width) + Math.abs(a.height - b.height) > 1) n.querySelector(".flt-back")!.animate([{ width: `${a.width}px`, height: `${a.height}px` }, { width: `${b.width}px`, height: `${b.height}px` }], { duration: 420, easing: EASE });
    });
    const grid = root.current!.querySelector<HTMLElement>(".flt-grid")!;
    const g = gone.current!;
    const place = g.getBoundingClientRect();
    // What no longer fits shrinks away where it was.
    was.node.forEach((n, id) => {
      if (now.has(id)) return;
      const [c, r] = [n.cloneNode(true) as HTMLElement, was.box.get(id)!];
      c.removeAttribute("data-flip");
      c.inert = true;
      Object.assign(c.style, { position: "absolute", listStyle: "none", left: `${r.left - place.left}px`, top: `${r.top - place.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0" });
      g.append(c);
      c.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.86)" }], { duration: 200, easing: "ease-in", fill: "forwards" }).onfinish = () => c.remove();
    });
    if (Math.abs(was.high - grid.clientHeight) > 1) grid.animate([{ height: `${was.high}px` }, { height: `${grid.clientHeight}px` }], { duration: 460, easing: EASE });
  }, [picked, open]);

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  return (
    <div ref={root} className={`flt ${className ?? ""}`} style={{ color: ink, "--flt-ring": accent, "--flt-way": way, ...style } as CSSProperties}>
      <div
        className="flt-bar"
        onKeyDown={(e) => {
          if (e.key !== "Escape" || !open) return;
          root.current?.querySelector<HTMLElement>(`[data-flip="g:${open}"] .flt-head`)?.focus();
          look();
          setOpen(null);
        }}
      >
        {groups.map((g) => {
          const mine = picked[g.id] ?? [];
          const is = open === g.id;
          const full = !is && mine.length > 0;
          return (
            <div key={g.id} data-flip={`g:${g.id}`} data-open={is} className="flt-pill" role="group" aria-label={g.title}>
              <span className="flt-back" aria-hidden style={{ background: full ? accent : soft(is ? 11 : 7), transition: "background-color .25s" }} />
              <div className="flt-in" style={{ color: full ? accentInk : ink }}>
                <button type="button" className="flt-head" aria-expanded={is} onClick={() => (look(), setOpen(is ? null : g.id))}>
                  <span>{full ? g.options.filter((o) => mine.includes(o.id)).map((o) => o.label).join(", ") : g.title}</span>
                  <svg width="13" height="13" viewBox="0 0 13 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6.5 1.5v10M1.5 6.5h10" /></svg>
                </button>
                {is
                  ? g.options.map((o, i) => {
                      const on = mine.includes(o.id);
                      const n = items.filter((t) => fits(t, picked, g.id) && [t.is[g.id] ?? []].flat().includes(o.id)).length;
                      return (
                        <button key={o.id} type="button" className="flt-opt" aria-pressed={on} disabled={!n && !on} onClick={() => toggle(g.id, o.id)} style={{ animationDelay: `${40 + i * 28}ms`, background: on ? accent : paper, color: on ? accentInk : ink }}>
                          {o.label} <small>{n}</small>
                        </button>
                      );
                    })
                  : null}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flt-sum">
        <span role="status"><b key={shown.length}>{shown.length}</b> {words[shown.length === 1 ? 0 : 1]}</span>
        {any ? <button type="button" className="flt-all" onClick={() => choose({})}>Show all</button> : null}
      </div>
      <div style={{ position: "relative" }}>
        <ul className="flt-grid" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))` }}>
          {shown.map((t) => <li key={t.id} data-flip={`i:${t.id}`} style={{ minWidth: 0 }}>{children(t)}</li>)}
          {shown.length ? null : <li style={{ gridColumn: "1 / -1", padding: "44px 16px", textAlign: "center", color: soft(68) }}>Nothing fits all of these</li>}
        </ul>
        <div ref={gone} className="flt-gone" aria-hidden />
      </div>
      <style href="aceternal-filters" precedence="default">{CSS}</style>
    </div>
  );
}
