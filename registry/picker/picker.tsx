"use client";

/*
  Picker: a multi-select where nothing blinks in or out. Choose something and it travels from the list into the
  field; take it away and it goes back to its own place. Self-contained: React only.
*/

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type PickerOption = { id: string; label: string; /** A small picture or dot in front of the label. */ mark?: ReactNode };

export type PickerProps = {
  options: PickerOption[];
  label: string;
  placeholder?: string;
  defaultValue?: string[];
  onChange?: (ids: string[]) => void;
  /** Most that can be chosen. */
  max?: number;
  empty?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.pck{font-size:15px;text-align:left}
.pck-field{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px;min-height:50px;box-sizing:border-box;border-radius:16px;cursor:text;transition:border-color .2s,box-shadow .2s}
.pck-field:focus-within{box-shadow:0 0 0 3px var(--pck-ring)}
.pck input{flex:1;min-width:110px;height:34px;padding:0 8px;border:0;background:none;color:inherit;font:inherit;font-size:16px;outline:0}
.pck input::placeholder{color:inherit;opacity:.62}
.pck-tag{display:inline-flex;align-items:center;gap:8px;height:34px;box-sizing:border-box;padding:0 12px;border:0;border-radius:17px;font:inherit;font-weight:500;color:inherit;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pck-tag:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.pck-tag svg{opacity:.6;margin-right:-3px}
.pck-tag:hover svg{opacity:1}
.pck-list{display:flex;flex-wrap:wrap;align-content:flex-start;gap:8px;margin:14px 0 0}
`;

export function Picker({ options, label, placeholder = "Add", defaultValue = [], onChange, max = Infinity, empty = "No match", ink = "#111113", paper = "#ffffff", className, style }: PickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const before = useRef(new Map<string, DOMRect>());
  const moved = useRef<string | null>(null);
  const id = useId();
  const [chosen, setChosen] = useState(defaultValue);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const left = options.filter((o) => !chosen.includes(o.id) && o.label.toLowerCase().includes(q));
  const full = chosen.length >= max;

  /* Remember where everything is, just before it changes. */
  const look = () => {
    before.current.clear();
    root.current?.querySelectorAll<HTMLElement>("[data-tag]").forEach((n) => before.current.set(n.dataset.tag!, n.getBoundingClientRect()));
  };
  const change = (next: string[], who: string) => {
    look();
    moved.current = who;
    setChosen(next);
    onChange?.(next);
  };
  const add = (o?: PickerOption) => {
    if (!o || full) return;
    change([...chosen, o.id], o.id);
    setQuery("");
  };
  const remove = (who: string) => change(chosen.filter((c) => c !== who), who);

  // After the change everything starts from where it was, and moves to where it is now.
  useLayoutEffect(() => {
    const old = before.current;
    if (!old.size || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.current?.querySelectorAll<HTMLElement>("[data-tag]").forEach((n) => {
      const a = old.get(n.dataset.tag!);
      const b = n.getBoundingClientRect();
      const main = n.dataset.tag === moved.current;
      if (!a) {
        n.animate([{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
        return;
      }
      const [dx, dy] = [a.left - b.left, a.top - b.top];
      if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
      n.style.zIndex = main ? "2" : "";
      n.style.position = "relative";
      const run = n.animate(
        main
          ? [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx * 0.42}px, ${dy * 0.5}px) scale(1.07)`, offset: 0.36 }, { transform: "none" }]
          : [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
        { duration: main ? 480 : 420, easing: "cubic-bezier(.22,1.08,.3,1)" },
      );
      run.onfinish = () => (n.style.zIndex = "");
    });
    old.clear();
    moved.current = null;
  }, [chosen, query]);

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const byId = new Map(options.map((o) => [o.id, o]));
  return (
    <div ref={root} className={`pck ${className ?? ""}`} style={{ "--pck-ring": soft(12), color: ink, ...style } as CSSProperties}>
      <label htmlFor={id} style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>{label}</label>
      <div className="pck-field" onClick={(e) => e.target === e.currentTarget && input.current?.focus()} style={{ background: paper, border: `1px solid ${soft(18)}` }}>
        {chosen.map((c) => {
          const o = byId.get(c);
          return o ? (
            <button key={c} type="button" data-tag={c} className="pck-tag" aria-label={`Remove ${o.label}`} onClick={() => remove(c)} style={{ background: ink, color: paper }}>
              {o.mark}
              {o.label}
              <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" aria-hidden><path d="M3 3l6 6M9 3l-6 6" /></svg>
            </button>
          ) : null;
        })}
        <input
          ref={input}
          id={id}
          value={query}
          autoComplete="off"
          placeholder={full ? "" : placeholder}
          onChange={(e) => {
            look();
            setQuery(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (q) add(left[0]);
            }
            if (e.key === "Backspace" && !query && chosen.length) remove(chosen[chosen.length - 1]!);
          }}
        />
      </div>
      <div className="pck-list" role="group" aria-label={`${label}, options`}>
        {left.map((o, i) => (
          <button key={o.id} type="button" data-tag={o.id} className="pck-tag" disabled={full} aria-label={`Add ${o.label}`} onClick={() => add(o)} style={{ background: paper, border: `1px solid ${soft(q && i === 0 ? 80 : 18)}`, opacity: full ? 0.45 : 1 }}>
            {o.mark}
            {o.label}
          </button>
        ))}
        {!left.length && q ? <span style={{ lineHeight: "34px", color: soft(66) }}>{empty}</span> : null}
      </div>
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{chosen.length} chosen</span>
      <style href="aceternal-picker" precedence="default">{CSS}</style>
    </div>
  );
}
