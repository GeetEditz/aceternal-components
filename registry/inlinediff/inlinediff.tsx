"use client";

/**
 * InlineDiff: changes to a text, shown inside it. Take or leave each one, and the words close up around your choice.
 *
 * The idea comes from Inline Diff by affectUI. This is an independent version of it.
 */

import { useState, type CSSProperties } from "react";

export type Change = { id: string; /** Words that go. */ old?: string; /** Words that come. */ new?: string };
export type InlineDiffProps = {
  /** The text, with changes in their places. */
  text: (string | Change)[];
  /** Called with the finished text when every change is decided. */
  onDone?: (text: string) => void;
  words?: { take?: string; leave?: string; all?: string; undo?: string; left?: string };
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.inl{box-sizing:border-box;width:100%;color:var(--inl-i);background:var(--inl-p);font-size:16px;letter-spacing:-.01em}
.inl button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.inl :focus-visible{outline:3px solid var(--inl-i);outline-offset:2px}
.inl{max-width:680px}
.inl-text{margin:0;font-size:clamp(20px,2.6vw,25px);line-height:1.6;letter-spacing:-.02em}
.inl-one{all:unset;cursor:pointer;border-radius:6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.inl-one del{color:color-mix(in srgb,var(--inl-i) 62%,var(--inl-p));text-decoration-thickness:2px}
.inl-one ins{text-decoration:none;color:var(--inl-a);font-weight:600;background:color-mix(in srgb,var(--inl-a) 11%,transparent);padding:2px 5px;border-radius:6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.inl-one[aria-pressed=true]{outline:2.5px solid var(--inl-a);outline-offset:3px}
.inl-new{animation:inl-in .7s ease-out}@keyframes inl-in{from{color:var(--inl-a)}}
.inl-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:24px;min-height:48px}
.inl-bar button{border:0;height:48px;padding:0 19px;border-radius:24px;font-weight:600;cursor:pointer;background:color-mix(in srgb,var(--inl-i) 8%,transparent)}
.inl-bar button:first-child{background:var(--inl-a);color:#fff}.inl-bar button:disabled{opacity:.35;cursor:default}
.inl-bar span{margin-left:auto;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.inl,.inl *{transition:none!important;animation:none!important}}
`;

export function InlineDiff({ text, onDone, words, label = "Suggested changes", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: InlineDiffProps) {
  const w = { take: "Take", leave: "Leave", all: "Take all", undo: "Undo", left: "left", ...words };
  const [said, setSaid] = useState<{ id: string; yes: boolean }[]>([]);
  const changes = text.filter((t): t is Change => typeof t !== "string");
  const open = changes.filter((c) => !said.some((s) => s.id === c.id));
  const [pick, setPick] = useState(changes[0]?.id);
  const on = open.find((c) => c.id === pick) ?? open[0];
  const say = (list: Change[], yes: boolean) => {
    const next = [...said, ...list.map((c) => ({ id: c.id, yes }))];
    const after = changes.slice(changes.findIndex((c) => c.id === list.at(-1)?.id) + 1).find((c) => !next.some((s) => s.id === c.id));
    setSaid(next);
    setPick(after?.id);
    if (next.length === changes.length) onDone?.(text.map((t) => (typeof t === "string" ? t : (next.find((s) => s.id === t.id)!.yes ? t.new : t.old) ?? "")).join(""));
  };
  return (
    <section aria-label={label} className={`inl${className ? ` ${className}` : ""}`} style={{ "--inl-i": ink, "--inl-p": paper, "--inl-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-inlinediff" precedence="default">{CSS}</style>
      <p className="inl-text">
        {text.map((t, i) => {
          if (typeof t === "string") return <span key={i}>{t}</span>;
          const s = said.find((q) => q.id === t.id);
          if (s) return <span key={i} className="inl-new">{s.yes ? t.new : t.old}</span>;
          return <button key={i} type="button" className="inl-one" aria-pressed={on?.id === t.id} aria-label={`${t.old ? `Remove ${t.old.trim()}` : ""}${t.old && t.new ? ", " : ""}${t.new ? `add ${t.new.trim()}` : ""}`} onClick={() => setPick(t.id)}>{t.old ? <del>{t.old}</del> : null}{t.old && t.new ? " " : null}{t.new ? <ins>{t.new}</ins> : null}</button>;
        })}
      </p>
      <div className="inl-bar">
        <button type="button" disabled={!on} onClick={() => on && say([on], true)}>{w.take}</button>
        <button type="button" disabled={!on} onClick={() => on && say([on], false)}>{w.leave}</button>
        <button type="button" disabled={!open.length} onClick={() => say(open, true)}>{w.all}</button>
        <button type="button" disabled={!said.length} onClick={() => { setPick(said.at(-1)!.id); setSaid(said.slice(0, -1)); }}>{w.undo}</button>
        <span aria-live="polite">{open.length} {w.left}</span>
      </div>
    </section>
  );
}
