"use client";

/*
  Tags: a field for more than one answer: labels, skills, people to invite. The words you type become the tag right
  where they are, and a suggestion flies in from below. Self-contained: React only.
*/

import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

export type TagsProps = {
  label: string;
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  /** Says whether a tag is all right. The ones that are not stay, and are pointed out. */
  check?: (tag: string) => boolean;
  /** Said when something is not right. */
  checkText?: string;
  max?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  accentInk?: string;
  wrong?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.08,.3,1)";
const CSS = `
.tgs{width:100%;font-size:17px;line-height:1.3}
.tgs-name{display:flex;justify-content:space-between;margin:0 4px 8px;font-size:16px;font-weight:550}
.tgs-box{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-height:60px;box-sizing:border-box;padding:8px;border-radius:20px;cursor:text;transition:box-shadow .2s}
.tgs-box:focus-within{box-shadow:0 0 0 2.5px var(--tgs-ring)}
.tgs ul{display:contents;list-style:none}
.tgs button{border:0;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.tgs button:focus-visible{outline:2.5px solid var(--tgs-ring);outline-offset:1px}
.tgs-tag{display:flex;align-items:center;max-width:100%;box-sizing:border-box;height:44px;padding-left:14px;border-radius:14px}
.tgs-tag>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tgs-tag button{flex:none;display:grid;place-items:center;width:40px;height:44px;padding:0;border-radius:14px;background:none;color:inherit}
.tgs-in{position:relative;flex:1 1 130px;min-width:0;height:44px}
.tgs-in input,.tgs-ghost{position:absolute;inset:0;width:100%;box-sizing:border-box;padding:0 8px;border:0;font:inherit;line-height:44px;white-space:pre;overflow:hidden}
.tgs-in input{outline:0;background:none;color:inherit}
.tgs-in input::placeholder{color:inherit;opacity:.6}
.tgs-more{display:flex;flex-wrap:wrap;gap:6px;min-height:44px;margin-top:10px}
.tgs-more button{height:44px;padding:0 14px;border-radius:14px;display:flex;align-items:center;gap:7px;max-width:100%}
@media(prefers-reduced-motion:reduce){.tgs *{animation:none!important;transition:none!important}}
`;

export function Tags({ label, defaultValue = [], onChange, suggestions = [], placeholder = "Type and press Enter", check, checkText = "One of these is not right", max = Infinity, ink = "#111113", paper = "#ffffff", accent = "#1d3bff", accentInk = "#ffffff", wrong = "#d92d20", className, style }: TagsProps) {
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [tags, setTags] = useState(defaultValue);
  const [text, setText] = useState("");
  const [said, setSaid] = useState("");
  const old = useRef<{ box: Map<string, DOMRect>; from: Map<string, DOMRect>; typed: DOMRect | null; high: number } | null>(null);
  const id = useId();

  const find = (attr: string) => root.current?.querySelectorAll<HTMLElement>(`[${attr}]`) ?? [];
  const look = (typed = false) => {
    const box = root.current!.querySelector<HTMLElement>(".tgs-box")!;
    old.current = {
      box: new Map([...find("data-tag")].map((n) => [n.dataset.tag!, n.getBoundingClientRect()])),
      from: new Map([...find("data-more")].map((n) => [n.dataset.more!, n.getBoundingClientRect()])),
      typed: typed ? field.current!.getBoundingClientRect() : null,
      high: box.offsetHeight,
    };
  };
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const save = (next: string[], what: string) => {
    setTags(next);
    setSaid(what);
    onChange?.(next);
  };
  const add = (raw: string, typed = true) => {
    const words = raw.split(/[,;\n\t]+/).map((s) => s.trim()).filter(Boolean);
    const next = [...tags];
    for (const w of words) {
      const twin = next.find((t) => t.toLowerCase() === w.toLowerCase());
      if (!twin && next.length < max) next.push(w);
      else if (twin && !calm()) [...find("data-tag")].find((n) => n.dataset.tag === twin)?.animate([{ transform: "none" }, { transform: "translateY(-11px)" }, { transform: "none" }, { transform: "translateY(-4px)" }, { transform: "none" }], { duration: 460, easing: "ease-out" });
    }
    setText("");
    if (next.length === tags.length) return void (words.length && setSaid(next.length >= max ? `No more than ${max}` : `${words[0]} is already there`));
    look(typed);
    save(next, `Added ${next.slice(tags.length).join(", ")}`);
  };
  const drop = (tag: string) => {
    look();
    save(tags.filter((t) => t !== tag), `Removed ${tag}`);
    field.current?.focus();
  };

  useLayoutEffect(() => {
    const was = old.current;
    old.current = null;
    if (!was || calm()) return;
    let fresh = 0;
    find("data-tag").forEach((n) => {
      const key = n.dataset.tag!;
      n.getAnimations().forEach((a) => a.cancel());
      const b = n.getBoundingClientRect();
      const a = was.box.get(key);
      if (a) {
        if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 0.5) n.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], { duration: 380, easing: EASE });
        return;
      }
      const s = was.from.get(key);
      const f = was.typed;
      const back = getComputedStyle(n).backgroundColor;
      const x = n.querySelector("button")!;
      x.animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "none" }], { duration: 240, delay: 150 + fresh * 45, easing: EASE, fill: "backwards" });
      if (f && !fresh)
        // The letters do not move: the colour spreads out around them.
        n.animate([{ transform: `translate(${f.left + 8 - b.left - 14}px, ${f.top - b.top}px)`, backgroundColor: "transparent", color: ink, clipPath: "inset(20% 40px 20% 8px round 10px)" }, { transform: "none", backgroundColor: back, clipPath: "inset(0 round 14px)" }], { duration: 340, easing: EASE });
      else if (s) n.animate([{ transform: `translate(${s.left - b.left}px, ${s.top - b.top}px)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.3,1.1,.3,1)" });
      else n.animate([{ opacity: 0, transform: "translateX(-16px) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 340, delay: fresh * 45, easing: EASE, fill: "backwards" });
      fresh++;
    });
    find("data-more").forEach((n) => {
      const [a, b] = [was.from.get(n.dataset.more!), n.getBoundingClientRect()];
      if (a && Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 0.5) n.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], { duration: 380, easing: EASE });
      else if (!a) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
    });
    const box = root.current!.querySelector<HTMLElement>(".tgs-box")!;
    if (box.offsetHeight !== was.high) box.animate([{ height: `${was.high}px` }, { height: `${box.offsetHeight}px` }], { duration: 320, easing: EASE });
  }, [tags, ink]);

  const typed = text.trim().toLowerCase();
  const left = suggestions.filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()));
  const fits = typed ? left.filter((s) => s.toLowerCase().includes(typed)).sort((a, b) => +b.toLowerCase().startsWith(typed) - +a.toLowerCase().startsWith(typed)) : left;
  const ghost = typed && text === text.trimStart() ? fits.find((s) => s.toLowerCase().startsWith(text.toLowerCase())) : undefined;
  const full = tags.length >= max;
  const bad = check ? tags.filter((t) => !check(t)) : [];
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  return (
    <div ref={root} className={`tgs ${className ?? ""}`} style={{ color: ink, "--tgs-ring": accent, ...style } as CSSProperties}>
      <div className="tgs-name">
        <label htmlFor={id}>{label}</label>
        {max < Infinity ? <span style={{ fontWeight: 400, color: soft(68), fontVariantNumeric: "tabular-nums" }}>{tags.length} of {max}</span> : null}
      </div>
      <div className="tgs-box" onPointerDown={(e) => e.target === e.currentTarget && (e.preventDefault(), field.current?.focus())} style={{ background: soft(6) }}>
        <ul aria-label={label}>
          {tags.map((t) => {
            const no = bad.includes(t);
            return (
              <li key={t} data-tag={t} className="tgs-tag" style={{ background: no ? `color-mix(in oklab, ${wrong} 14%, ${paper})` : accent, color: no ? `color-mix(in oklab, ${wrong} 82%, ${ink})` : accentInk }}>
                <span style={no ? { textDecoration: `underline wavy ${wrong} 1.5px`, textUnderlineOffset: 4 } : undefined}>{t}</span>
                <button type="button" aria-label={`Remove ${t}`} onClick={() => drop(t)}><svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden><path d="M2 2l8 8M10 2l-8 8" /></svg></button>
              </li>
            );
          })}
        </ul>
        <div className="tgs-in">
          {ghost ? <div className="tgs-ghost" aria-hidden style={{ color: soft(46) }}><span style={{ color: "transparent" }}>{text}</span>{ghost.slice(text.length)}</div> : null}
          <input
            ref={field}
            id={id}
            value={text}
            autoComplete="off"
            aria-describedby={`${id}s`}
            aria-invalid={bad.length > 0}
            placeholder={full ? "" : tags.length ? "Add another" : placeholder}
            onChange={(e) => (/[,;]/.test(e.target.value) ? add(e.target.value) : setText(e.target.value))}
            onPaste={(e) => {
              const v = e.clipboardData.getData("text");
              if (!/[,;\n\t]/.test(v)) return;
              e.preventDefault();
              add(text + v, false);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              const end = e.currentTarget.selectionStart === text.length;
              if (e.key === "Enter" && text.trim()) add(text);
              else if ((e.key === "Tab" || (e.key === "ArrowRight" && end)) && ghost && !e.shiftKey) add(ghost);
              else if (e.key === "Backspace" && !text && tags.length) {
                // The last tag turns back into words, to be changed.
                const t = tags[tags.length - 1]!;
                look();
                save(tags.slice(0, -1), `${t} can be changed`);
                setText(t);
              } else return;
              e.preventDefault();
            }}
          />
        </div>
      </div>
      {suggestions.length && !full ? (
        <div className="tgs-more" role="group" aria-label="Suggestions">
          {fits.slice(0, 6).map((s) => (
            <button key={s} type="button" data-more={s} onPointerDown={(e) => e.pointerType === "mouse" && e.preventDefault()} onClick={() => add(s, false)} style={{ background: paper, color: ink, boxShadow: `inset 0 0 0 1.5px ${soft(16)}` }}>
              <svg width="11" height="11" viewBox="0 0 11 11" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden><path d="M5.5 1v9M1 5.5h9" /></svg>
              {s}
            </button>
          ))}
        </div>
      ) : null}
      {check ? <p style={{ minHeight: 24, margin: "8px 4px 0", fontSize: 15, color: wrong }}>{bad.length ? checkText : ""}</p> : null}
      <span id={`${id}s`} role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{said}</span>
      <style href="aceternal-tags" precedence="default">{CSS}</style>
    </div>
  );
}
