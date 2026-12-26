"use client";

/**
 * GhostText: a text field that finishes your sentence in grey. Press Tab and the ink runs into it, or take it word by word.
 *
 * The idea comes from Smart Compose in Gmail. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

export type GhostTextProps = {
  value: string;
  onChange: (v: string) => void;
  /** Gets what is written so far and returns how it may go on, or null. It may take its time. */
  suggest: (text: string) => string | null | Promise<string | null>;
  onAccept?: (added: string) => void;
  /** How long to wait after the last key, in milliseconds. */
  wait?: number;
  label?: string;
  placeholder?: string;
  /** Lines it shows at least. */
  rows?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ght{box-sizing:border-box;width:100%;color:var(--ght-i);background:var(--ght-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.ght *{box-sizing:border-box}
.ght p,.ght ul,.ght ol{margin:0;padding:0;list-style:none}
:where(.ght) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.ght :focus-visible{outline:3px solid var(--ght-i);outline-offset:2px}
.ght{border-radius:22px;padding:20px 22px 14px;cursor:text;border:2px solid color-mix(in srgb,var(--ght-i) 15%,var(--ght-p));transition:border-color .2s}.ght:focus-within{border-color:var(--ght-a)}
.ght-w{position:relative;font-size:19px;line-height:1.5}
.ght-m,.ght-w textarea{margin:0;padding:0;font:inherit;letter-spacing:inherit;line-height:inherit;white-space:pre-wrap;overflow-wrap:break-word;word-break:normal;width:100%;border:0}
.ght-m{min-height:calc(1.500em*var(--rows));pointer-events:none}
.ght-w textarea{position:absolute;inset:0;height:100%;resize:none;overflow:hidden;background:none;color:transparent;caret-color:var(--ght-a);outline:0!important;scrollbar-width:none}.ght-w textarea::placeholder{color:color-mix(in srgb,var(--ght-i) 62%,var(--ght-p));opacity:1}.ght-w textarea::selection{color:transparent;background:color-mix(in srgb,var(--ght-a) 28%,transparent)}
.ght-g{color:color-mix(in srgb,var(--ght-i) 58%,var(--ght-p));animation:ght-in .28s both}@keyframes ght-in{from{opacity:0}}
.ght-n{color:transparent;background:linear-gradient(90deg,var(--ght-i) 0 33%,var(--ght-a) 50%,color-mix(in srgb,var(--ght-i) 58%,var(--ght-p)) 66%) 100% 0/300% 100%;-webkit-background-clip:text;background-clip:text;animation:ght-ink .55s ease-out both;-webkit-box-decoration-break:slice}@keyframes ght-ink{to{background-position:0 0}}
.ght-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;min-height:44px;margin-top:8px;cursor:default}.ght-foot button{display:flex;align-items:center;gap:9px;height:44px;padding:0 15px;border:0;border-radius:14px;background:color-mix(in srgb,var(--ght-i) 7%,var(--ght-p));cursor:pointer;font-size:15px!important;font-weight:600!important;animation:ght-in .2s}.ght-foot kbd{font:inherit;font-weight:650;padding:2px 8px;border-radius:7px;background:var(--ght-p);border:1.500px solid color-mix(in srgb,var(--ght-i) 22%,var(--ght-p));border-bottom-width:3px}
.ght-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (hover:none){.ght-foot kbd{display:none}}
@media (prefers-reduced-motion:reduce){.ght,.ght *{transition:none!important;animation:none!important}}
`;

export function GhostText({ value, onChange, suggest, onAccept, wait = 180, label = "Message", placeholder = "Write something", rows = 5, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: GhostTextProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [ghost, setGhost] = useState<{ after: string; text: string } | null>(null);
  const [fresh, setFresh] = useState<{ from: number; full: string } | null>(null);
  const [end, setEnd] = useState(true);
  const ask = useRef(suggest);
  const quiet = useRef<string | null>(null);
  useEffect(() => { ask.current = suggest; });
  // It only counts if nothing was written in the meantime.
  const now = ghost && value.startsWith(ghost.after) && (ghost.after + ghost.text).startsWith(value) ? (ghost.after + ghost.text).slice(value.length) : "";
  const has = now.length > 0;
  useEffect(() => {
    if (has || !value.trim() || quiet.current === value) return;
    let old = false;
    const t = setTimeout(async () => { const s = await Promise.resolve(ask.current(value)).catch(() => null); if (!old && s) setGhost({ after: value, text: s }); }, wait);
    return () => { old = true; clearTimeout(t); };
  }, [value, wait, has]);
  const shown = end ? now : "";
  const take = (word: boolean) => {
    if (!shown) return;
    const add = word ? (/^\s*\S+/.exec(shown)?.[0] ?? shown) : shown, full = value + add;
    setFresh({ from: value.length, full });
    onChange(full);
    onAccept?.(add);
    requestAnimationFrame(() => { const f = field.current; if (f) { f.focus({ preventScroll: true }); f.setSelectionRange(full.length, full.length); } });
  };
  const keys = (e: KeyboardEvent) => {
    if (!shown || e.nativeEvent.isComposing) return;
    if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); take(false); }
    else if (e.key === "ArrowRight") { e.preventDefault(); take(e.ctrlKey || e.altKey || e.metaKey); }
    else if (e.key === "Escape") { e.stopPropagation(); quiet.current = value; setGhost(null); }
  };
  const look = () => { const f = field.current!; setEnd(f.selectionStart === f.value.length && f.selectionEnd === f.value.length); };
  const inked = fresh && value === fresh.full ? fresh : null;
  return (
    <div className={`ght${className ? ` ${className}` : ""}`} style={{ "--ght-i": ink, "--ght-p": paper, "--ght-a": accent, ...style } as CSSProperties} onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) field.current?.focus(); }}>
      <style href="aceternal-ghosttext" precedence="default">{CSS}</style>
      <div className="ght-w" style={{ "--rows": rows } as CSSProperties}>
        <div className="ght-m" aria-hidden>{inked ? <>{value.slice(0, inked.from)}<span key={inked.from} className="ght-n">{value.slice(inked.from)}</span></> : value}{shown ? <span key={ghost!.after} className="ght-g">{shown}</span> : null}{"\u200b"}</div>
        <textarea ref={field} aria-label={label} placeholder={placeholder} value={value} onChange={(e) => { quiet.current = null; onChange(e.target.value); }} onKeyDown={keys} onSelect={look} />
      </div>
      <div className="ght-foot">{shown ? <><button type="button" onClick={() => take(true)}>One word <kbd>Ctrl →</kbd></button><button type="button" onClick={() => take(false)}>Take it <kbd>Tab</kbd></button></> : null}</div>
      <span className="ght-sr" role="status">{shown ? `Suggestion: ${shown}. Press Tab to take it.` : ""}</span>
    </div>
  );
}
