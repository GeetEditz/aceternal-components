"use client";

/*
  People: a row of faces that is also the list of members. Open it and every face travels from the row to its own line,
  with the name coming out from behind it. Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Person = { id: string; name: string; note?: string; /** Address of a picture. Without one, initials are shown. */ image?: string; color?: string; ink?: string; online?: boolean };

export type PeopleProps = {
  people: Person[];
  /** Faces to show when closed. The rest becomes a number. */
  faces?: number;
  title?: string;
  /** Something at the end of a line, such as a button. */
  action?: (person: Person) => ReactNode;
  /** The side that stays in place when it opens. */
  align?: "left" | "right" | "center";
  /** Width when open. */
  width?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.3,1.16,.32,1)";
const CSS = `
.ppl{position:relative;height:56px}
.ppl-box{position:absolute;top:0;overflow:hidden;box-sizing:border-box;z-index:20;max-width:calc(100vw - 24px);transition:width .52s ${EASE},height .52s ${EASE},border-radius .4s,box-shadow .4s}
.ppl-open{position:absolute;inset:0;border:0;padding:0;background:none;cursor:pointer;z-index:3;border-radius:28px}
.ppl :focus-visible{outline:2px solid currentColor;outline-offset:-3px}
.ppl-row{position:absolute;left:0;right:0;top:0;height:60px;transition:transform .52s ${EASE}}
.ppl-face{position:absolute;left:8px;top:8px;width:40px;height:40px;border-radius:20px;display:grid;place-items:center;font-size:15px;font-weight:600;box-shadow:0 0 0 2.5px var(--ppl-paper);transition:transform .52s ${EASE},opacity .2s}
.ppl-face img{width:100%;height:100%;border-radius:inherit;object-fit:cover}
.ppl[data-open=false] .ppl-box:hover .ppl-face{transform:translateX(calc(var(--i)*4px))}
.ppl-words{position:absolute;left:62px;right:12px;top:0;height:56px;display:flex;align-items:center;justify-content:space-between;gap:10px;transition:opacity .22s,transform .45s ${EASE}}
.ppl[data-open=false] .ppl-words{opacity:0;transform:translateX(-26px)}
.ppl-on{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:6px;background:#17a35b;box-shadow:0 0 0 2.5px var(--ppl-paper);transition:scale .3s .25s}
.ppl[data-open=false] .ppl-on{scale:0;transition-delay:0s}
.ppl-list{position:absolute;inset:0;margin:0;padding:0;list-style:none;overflow:hidden;scrollbar-width:none}
.ppl[data-open=true] .ppl-list{overflow-y:auto}
.ppl-head{position:absolute;left:18px;right:8px;top:6px;height:44px;display:flex;align-items:center;justify-content:space-between;transition:opacity .25s;z-index:2}
.ppl-x{width:44px;height:44px;border:0;border-radius:22px;background:none;color:inherit;display:grid;place-items:center;cursor:pointer}
@media(prefers-reduced-motion:reduce){.ppl *{transition:none!important}}
`;

export function People({ people, faces = 4, title = "Members", action, align = "left", width = 340, ink = "#111113", paper = "#ffffff", className, style }: PeopleProps) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const shut = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLUListElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const shown = Math.min(faces, people.length);
  const rest = people.length - shown;
  const slim = 56 + (shown - 1) * 34 + (rest ? 38 : 0);
  const full = Math.min(people.length, 6.5) * 60 + 62;
  const toggle = (on: boolean) => {
    if (scroller.current) scroller.current.scrollTop = 0;
    setOpen(on);
    requestAnimationFrame(() => (on ? shut : trigger).current?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (root.current?.contains(e.target as Node)) return;
      if (scroller.current) scroller.current.scrollTop = 0;
      setOpen(false);
    };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const side: CSSProperties = align === "right" ? { right: 0 } : align === "center" ? { left: "50%", translate: "-50% 0" } : { left: 0 };

  return (
    <div ref={root} className={`ppl ${className ?? ""}`} data-open={open} onKeyDown={(e) => e.key === "Escape" && open && toggle(false)} style={{ width: slim, color: ink, "--ppl-paper": paper, ...style } as CSSProperties}>
      <div className="ppl-box" style={{ ...side, width: open ? width : slim, height: open ? full : 56, borderRadius: open ? 24 : 28, background: paper, border: `1px solid ${soft(10)}`, boxShadow: open ? "0 30px 70px -28px rgb(0 0 0 / .34)" : "0 1px 2px rgb(0 0 0 / .05)" }}>
        <div className="ppl-head" style={{ opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none" }} inert={!open}>
          <strong style={{ fontWeight: 600, fontSize: 16 }}>{title}, {people.length}</strong>
          <button ref={shut} type="button" className="ppl-x" aria-label="Close" onClick={() => toggle(false)}><svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" aria-hidden><path d="M3.500 3.500l9 9M12.500 3.500l-9 9" /></svg></button>
        </div>
        <ul ref={scroller} id={id} className="ppl-list" inert={!open} aria-label={title} style={{ top: open ? 54 : 0, transition: `top .52s ${EASE}` }}>
          {people.map((p, i) => {
            const at = Math.min(i, shown - 1);
            const wait = `${Math.min(i, 7) * 22}ms`;
            return (
              <li key={p.id} className="ppl-row" style={{ transform: open ? `translateY(${i * 60}px)` : "none", transitionDelay: wait, zIndex: i }}>
                <span aria-hidden className="ppl-face" style={{ "--i": at, left: open ? 14 : 7 + at * 34, background: p.color ?? soft(12), color: p.ink ?? ink, opacity: open || i < shown ? 1 : 0, transition: `left .52s ${EASE} ${wait}, transform .3s ${EASE}, opacity .2s` } as CSSProperties}>
                  {p.image ? <img src={p.image} alt="" /> : p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  {p.online ? <span className="ppl-on" /> : null}
                </span>
                <span className="ppl-words" style={{ left: 68, transitionDelay: open ? `${80 + Math.min(i, 7) * 28}ms` : "0ms" }}>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 16, fontWeight: 500, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
                    {p.note ? <span style={{ display: "block", fontSize: 14, lineHeight: 1.3, color: soft(64) }}>{p.note}</span> : null}
                  </span>
                  {action?.(p)}
                </span>
              </li>
            );
          })}
        </ul>
        {rest ? <span aria-hidden style={{ position: "absolute", right: 14, top: 0, lineHeight: "54px", fontSize: 15, fontWeight: 600, opacity: open ? 0 : 1, transition: "opacity .15s" }}>+{rest}</span> : null}
        {open ? null : <button ref={trigger} type="button" className="ppl-open" aria-expanded={false} aria-controls={id} aria-label={`${title}: ${people.slice(0, shown).map((p) => p.name).join(", ")}${rest ? ` and ${rest} more` : ""}`} onClick={() => toggle(true)} />}
      </div>
      <style href="aceternal-people" precedence="default">{CSS}</style>
    </div>
  );
}
