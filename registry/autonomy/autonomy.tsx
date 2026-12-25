"use client";

/**
 * Autonomy: how much an assistant may do on its own. Slide to one of three stops and its actions
 * glide between "on its own" and "asks first". Lock one, and it always asks.
 *
 * The idea comes from Autonomy Dial by affectUI. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type AutonomyAction = {
  id: string;
  label: string;
  /** 0 is harmless, 1 is risky, 2 cannot be undone. */
  risk: 0 | 1 | 2;
  icon?: ReactNode;
  /** Always asks, whatever the dial says. */
  locked?: boolean;
};
export type AutonomyProps = {
  actions: AutonomyAction[];
  /** Stop at the start: 0 asks always, 1 asks when it is risky, 2 never asks. */
  defaultLevel?: 0 | 1 | 2;
  /** Called with the stop, and the ids of all actions that now run without asking. */
  onChange?: (level: 0 | 1 | 2, free: string[]) => void;
  /** Names of the three stops. */
  levels?: [string, string, string];
  /** Headings of the two groups. */
  groups?: [string, string];
  /** Words for risk 1 and 2. */
  risks?: [string, string];
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const ROW = 56;
const HEAD = 46;
const CSS = `
.aut{box-sizing:border-box;width:100%;max-width:440px;color:var(--aut-i);background:var(--aut-p)}
.aut-dial{position:relative;display:grid;grid-template-columns:repeat(3,1fr);height:60px;border-radius:30px;background:color-mix(in srgb,var(--aut-i) 8%,transparent);touch-action:pan-y;cursor:pointer;-webkit-user-select:none;user-select:none}
.aut-fill{position:absolute;inset:5px auto 5px 5px;border-radius:25px;background:var(--aut-a);width:calc((100% - 10px)*(var(--aut-x) + 1)/3);transition:width .5s cubic-bezier(.25,1.25,.4,1)}
.aut-dial[data-held] .aut-fill{transition:none}
.aut-dial label{position:relative;display:grid;place-items:center;font-size:16px;font-weight:600;letter-spacing:-.01em;cursor:pointer;transition:color .25s}
.aut-dial label[data-in]{color:var(--aut-t)}
.aut-dial input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.aut-dial:has(:focus-visible){outline:3px solid var(--aut-i);outline-offset:3px}
.aut-all{position:relative;margin:14px 0 0;padding:0;list-style:none}
.aut-all>*{position:absolute;left:0;right:0;top:0;transform:translateY(var(--aut-y));transition:transform .6s cubic-bezier(.3,1.18,.4,1);transition-delay:var(--aut-d,0ms)}
.aut-head{height:${HEAD}px;margin:0;display:flex;align-items:flex-end;gap:8px;padding-bottom:8px;box-sizing:border-box;font-size:15px;font-weight:500;color:color-mix(in srgb,var(--aut-i) 66%,var(--aut-p))}
.aut-head b{font-weight:600;color:var(--aut-i);font-variant-numeric:tabular-nums}
.aut-row{height:${ROW}px;display:flex;align-items:center;gap:12px;border-top:1px solid color-mix(in srgb,var(--aut-i) 11%,transparent);background:var(--aut-p);font-size:17px;font-weight:550;letter-spacing:-.012em}
.aut-row>i{flex:none;width:12px;height:12px;border-radius:50%;box-shadow:inset 0 0 0 2.5px var(--aut-i);transition:background-color .3s,box-shadow .3s}
.aut-row[data-free]>i{background:var(--aut-a);box-shadow:inset 0 0 0 2.5px var(--aut-a)}
.aut-row small{font-size:14px;font-weight:500;color:color-mix(in srgb,var(--aut-i) 66%,var(--aut-p))}
.aut-row small[data-r="2"]{color:var(--aut-w)}
.aut-lock{all:unset;margin-left:auto;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;cursor:pointer;opacity:.42;transition:opacity .2s,background-color .2s;-webkit-tap-highlight-color:transparent}
.aut-lock:hover,.aut-lock[aria-pressed=true]{opacity:1}
.aut-lock:hover{background:color-mix(in srgb,var(--aut-i) 8%,transparent)}
.aut-lock:focus-visible{opacity:1;outline:3px solid var(--aut-i);outline-offset:-3px}
.aut-lock path{transition:transform .35s cubic-bezier(.3,1.5,.5,1);transform-origin:16px 11px}
.aut-lock[aria-pressed=false] path{transform:rotate(28deg) translateY(-1px)}
@media (prefers-reduced-motion:reduce){.aut *{transition:none!important}}
`;

export function Autonomy({ actions, defaultLevel = 1, onChange, levels = ["Always ask", "If risky", "On its own"], groups = ["Does on its own", "Asks you first"], risks = ["Risky", "Cannot be undone"], label = "How much it may do on its own", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: AutonomyProps) {
  const [level, setLevel] = useState<0 | 1 | 2>(defaultLevel);
  const [locks, setLocks] = useState(() => new Set(actions.filter((a) => a.locked).map((a) => a.id)));
  const [hold, setHold] = useState<number | null>(null);
  const dial = useRef<HTMLDivElement>(null);
  const start = useRef(0);
  const name = useRef(`aut-${actions.map((a) => a.id).join("")}`);
  const free = (a: AutonomyAction, l = level, k = locks) => !k.has(a.id) && (l === 2 || (l === 1 && a.risk === 0));
  const on = actions.filter((a) => free(a));
  const off = actions.filter((a) => !free(a));
  const below = HEAD + Math.max(1, on.length) * ROW;
  const tell = (l: 0 | 1 | 2, k: Set<string>) => onChange?.(l, actions.filter((a) => free(a, l, k)).map((a) => a.id));
  const go = (l: 0 | 1 | 2) => {
    if (l === level) return;
    setLevel(l);
    tell(l, locks);
  };
  const where = (e: PointerEvent) => {
    const r = dial.current!.getBoundingClientRect();
    return Math.max(0, Math.min(2, ((e.clientX - r.left) / r.width) * 3 - 0.5));
  };

  return (
    <div className={`aut${className ? ` ${className}` : ""}`} style={{ "--aut-i": ink, "--aut-p": paper, "--aut-a": accent, "--aut-t": "#ffffff", "--aut-w": "#c8281a", ...style } as CSSProperties}>
      <style href="aceternal-autonomy" precedence="default">{CSS}</style>
      <div
        ref={dial}
        role="radiogroup"
        aria-label={label}
        className="aut-dial"
        data-held={hold !== null || undefined}
        style={{ "--aut-x": hold ?? level } as CSSProperties}
        onPointerDown={(e) => void (start.current = e.clientX)}
        onPointerMove={(e) => {
          if (!e.buttons || (hold === null && Math.abs(e.clientX - start.current) < 5)) return;
          if (hold === null) e.currentTarget.setPointerCapture(e.pointerId);
          const x = where(e);
          setHold(x);
          go(Math.round(x) as 0 | 1 | 2);
        }}
        onPointerUp={() => setHold(null)}
        onPointerCancel={() => setHold(null)}
      >
        <span className="aut-fill" />
        {levels.map((l, i) => (
          <label key={l} data-in={i <= Math.round(hold ?? level) || undefined}>
            <input type="radio" name={name.current} checked={level === i} onChange={() => go(i as 0 | 1 | 2)} />
            <span style={{ position: "relative" }}>{l}</span>
          </label>
        ))}
      </div>
      <ul className="aut-all" style={{ height: below + HEAD + Math.max(1, off.length) * ROW }}>
        {[groups[0], groups[1]].map((g, i) => (
          <li key={g} className="aut-head" style={{ "--aut-y": `${i ? below : 0}px` } as CSSProperties}>{g} <b>{i ? off.length : on.length}</b></li>
        ))}
        {actions.map((a, i) => {
          const is = free(a);
          const y = is ? HEAD + on.indexOf(a) * ROW : below + HEAD + off.indexOf(a) * ROW;
          return (
            <li key={a.id} className="aut-row" data-free={is || undefined} style={{ "--aut-y": `${y}px`, "--aut-d": `${i * 22}ms` } as CSSProperties}>
              {a.icon ?? <i />}
              <span>{a.label}</span>
              {a.risk ? <small data-r={a.risk}>{risks[a.risk - 1]}</small> : null}
              <button
                type="button"
                className="aut-lock"
                aria-pressed={locks.has(a.id)}
                aria-label={`Always ask before: ${a.label}`}
                onClick={() => {
                  const k = new Set(locks);
                  if (!k.delete(a.id)) k.add(a.id);
                  setLocks(k);
                  tell(level, k);
                }}
              >
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 10V7a4 4 0 0 1 8 0v3" /><rect x="4.5" y="10" width="13" height="8.5" rx="2.5" fill="currentColor" /></svg>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
