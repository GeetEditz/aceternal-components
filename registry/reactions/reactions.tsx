"use client";

/**
 * Reactions: hold the button and a row of reactions comes up. They grow under your finger, and the one you let go of jumps into the button.
 *
 * The idea comes from the reactions on Facebook and LinkedIn. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type Reaction = { id: string; label: string; color: string; icon: ReactNode };

export type ReactionsProps = {
  /** The first one is what a short press gives. */
  reactions: Reaction[];
  /** How many there are of each, without yours. */
  counts?: Record<string, number>;
  value: string | null;
  onChange: (id: string | null) => void;
  /** Word on the button while nothing is chosen. */
  text?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rea{box-sizing:border-box;width:100%;color:var(--rea-i);background:var(--rea-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.rea *{box-sizing:border-box}
.rea p,.rea ul,.rea ol{margin:0;padding:0;list-style:none}
:where(.rea) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.rea :focus-visible{outline:3px solid var(--rea-i);outline-offset:2px}
.rea-line{position:relative;display:flex;align-items:center;gap:14px}
.rea-main{position:relative;display:flex;align-items:center;gap:10px;min-height:52px;padding:0 20px 0 12px;border:0;border-radius:26px;background:color-mix(in srgb,var(--rea-i) 8%,transparent);font-size:17px;font-weight:600;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transition:background-color .2s}
.rea-main[data-on]{background:color-mix(in srgb,var(--c) 16%,var(--rea-p))}
.rea-ico{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--c);color:#fff}.rea-ico svg{width:58%;height:58%}
.rea-main .rea-ico{animation:rea-jump .5s cubic-bezier(.3,1.3,.45,1)}@keyframes rea-jump{0%{transform:translate(var(--fx),-70px) scale(1.9)}55%{transform:translate(0,6px) scale(.86)}}
.rea-main .rea-ico[data-still]{animation:none;background:none;color:inherit;box-shadow:inset 0 0 0 2.4px currentColor}
.rea-bar{position:absolute;left:0;bottom:calc(100% + 12px);display:flex;align-items:flex-end;height:64px;padding:0 8px 8px;border-radius:32px;background:var(--rea-p);box-shadow:0 0 0 1px color-mix(in srgb,var(--rea-i) 12%,transparent),0 10px 34px rgb(0 0 0/.18);transform-origin:36px 100%;transition:transform .32s cubic-bezier(.3,1.4,.4,1),opacity .16s,visibility 0s;z-index:2;touch-action:none}
.rea-bar:not([data-open]){transform:scale(.5) translateY(26px);opacity:0;visibility:hidden;transition:transform .2s,opacity .16s,visibility 0s .2s}
.rea-bar button{position:relative;border:0;padding:0;background:none;width:calc(48px*var(--k));height:48px;display:flex;align-items:flex-end;justify-content:center;cursor:pointer;transition:width .16s ease-out;border-radius:24px}
.rea-bar button .rea-ico{flex:none;width:42px;height:42px;margin-bottom:3px;transform-origin:50% 100%;transform:scale(var(--k));transition:transform .16s ease-out}
.rea-bar em{position:absolute;left:50%;bottom:calc(100% + 34px);translate:-50% 0;padding:4px 11px;border-radius:14px;background:var(--rea-i);color:var(--rea-p);font-style:normal;font-size:15px;font-weight:600;white-space:nowrap;opacity:0;transform:translateY(8px);transition:opacity .14s,transform .2s;pointer-events:none}.rea-bar button[data-near] em{opacity:1;transform:none}
.rea-sum{display:flex;align-items:center;font-size:16px;font-weight:600;font-variant-numeric:tabular-nums}.rea-sum .rea-ico{width:26px;height:26px;margin-right:-7px;box-shadow:0 0 0 2.500px var(--rea-p)}.rea-sum b{margin-left:15px;font-weight:600}
@media (prefers-reduced-motion:reduce){.rea,.rea *{transition:none!important;animation:none!important}}
`;

export function Reactions({ reactions, counts = {}, value, onChange, text = "React", ink = "#111113", paper = "#ffffff", className, style }: ReactionsProps) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** A finger that opened the bar and is still down. */
  const held = useRef(false);
  const skip = useRef(false);
  const [open, setOpen] = useState(false);
  const [x, setX] = useState<number | null>(null);
  const [fx, setFx] = useState(0);
  const mine = reactions.find((r) => r.id === value);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const out = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [open]);
  const later = (o: boolean, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setOpen(o); if (!o) setX(null); }, ms);
  };
  const near = x === null ? -1 : Math.max(0, Math.min(reactions.length - 1, Math.floor((x - 8) / 48)));
  const inBar = (e: PointerEvent) => {
    const r = bar.current!.getBoundingClientRect();
    const share = (e.clientX - r.left - 8) / Math.max(1, r.width - 16);
    return e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 50 && e.clientY < r.bottom + 30 ? 8 + Math.max(0, Math.min(0.999, share)) * reactions.length * 48 : null;
  };
  const pick = (i: number, focus = false) => {
    clearTimeout(timer.current);
    const r = reactions[i];
    setFx(i * 48);
    setOpen(false);
    setX(null);
    if (r) onChange(r.id === value ? null : r.id);
    if (focus) main.current!.focus();
  };
  const all = reactions.map((r) => ({ ...r, n: (counts[r.id] ?? 0) + (r.id === value ? 1 : 0) })).filter((r) => r.n).sort((a, b) => b.n - a.n);
  const total = all.reduce((n, r) => n + r.n, 0);
  return (
    <div ref={root} className={`rea${className ? ` ${className}` : ""}`} style={{ "--rea-i": ink, "--rea-p": paper, ...style } as CSSProperties} onKeyDown={(e: KeyboardEvent) => { if (e.key === "Escape" && open) { setOpen(false); main.current!.focus(); } }}>
      <style href="aceternal-reactions" precedence="default">{CSS}</style>
      <div className="rea-line" onPointerLeave={(e) => e.pointerType === "mouse" && later(false, 260)}>
        <div ref={bar} className="rea-bar" data-open={open ? "" : undefined} role="group" aria-label="Reactions" onPointerEnter={() => clearTimeout(timer.current)} onPointerMove={(e) => e.pointerType === "mouse" && setX(inBar(e))} onPointerLeave={() => setX(null)}>
          {reactions.map((r, i) => {
            const k = x === null ? 1 : near === i ? 1.55 : Math.abs(near - i) === 1 ? 1.08 : 0.88;
            return <button key={r.id} type="button" aria-label={r.label} aria-pressed={r.id === value} tabIndex={open ? 0 : -1} data-near={near === i ? "" : undefined} style={{ "--k": k, "--c": r.color } as CSSProperties} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setX(8 + i * 48 + 24)} onClick={() => pick(i, true)}><em aria-hidden>{r.label}</em><span className="rea-ico">{r.icon}</span></button>;
          })}
        </div>
        <button
          ref={main} type="button" className="rea-main" data-on={mine ? "" : undefined} aria-expanded={open} aria-label={mine ? `${mine.label}, take back` : text} style={{ "--c": mine?.color ?? "transparent", "--fx": `${fx}px` } as CSSProperties}
          onPointerEnter={(e) => e.pointerType === "mouse" && later(true, 280)}
          onPointerDown={(e) => {
            skip.current = false;
            if (e.pointerType === "mouse") return;
            e.currentTarget.setPointerCapture(e.pointerId);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => { held.current = true; skip.current = true; setOpen(true); }, 300);
          }}
          onPointerMove={(e) => held.current && setX(inBar(e))}
          onPointerUp={(e) => {
            if (e.pointerType === "mouse") return;
            clearTimeout(timer.current);
            // Let go on one: that is the choice. Let go on the button: the bar stays, to tap.
            if (held.current && near >= 0) pick(near);
            held.current = false;
          }}
          onPointerCancel={() => { clearTimeout(timer.current); held.current = false; }}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => bar.current!.querySelector("button")!.focus());
          }}
          onClick={() => {
            if (skip.current) return void (skip.current = false);
            clearTimeout(timer.current);
            if (mine) { setOpen(false); onChange(null); } else pick(0);
          }}
        >
          <span key={value ?? "none"} className="rea-ico" data-still={mine ? undefined : ""}>{mine ? mine.icon : reactions[0]?.icon}</span>{mine ? mine.label : text}
        </button>
        {total ? <span className="rea-sum" role="img" aria-label={`${total} reactions`}>{all.slice(0, 3).map((r) => <span key={r.id} className="rea-ico" style={{ "--c": r.color } as CSSProperties}>{r.icon}</span>)}<b>{total}</b></span> : null}
      </div>
    </div>
  );
}
