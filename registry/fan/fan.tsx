"use client";

/**
 * Fan: press and hold a picture, and its buttons fan out around your finger. Slide onto one and let go, all in a single movement.
 *
 * The idea comes from Pinterest. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type FanAction = { id: string; label: string; icon: ReactNode };
export type FanProps = {
  /** Three to five work best. */
  actions: FanAction[];
  onPick: (id: string) => void;
  /** What this is a menu for, read out by screen readers. */
  label: string;
  /** What you hold: a picture, a card, a row. */
  children: ReactNode;
  /** How long to hold, in milliseconds. */
  hold?: number;
  /** Distance of the buttons from the finger. */
  reach?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.fan{box-sizing:border-box;width:100%;color:var(--fan-i);background:var(--fan-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.fan *{box-sizing:border-box}
.fan p,.fan ul,.fan ol{margin:0;padding:0;list-style:none}
:where(.fan) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.fan :focus-visible{outline:3px solid var(--fan-i);outline-offset:2px}
.fan{position:relative;background:none;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.fan[data-on]{z-index:70}
.fan-s{position:fixed;inset:0;background:var(--fan-p);opacity:0;animation:fan-s .22s forwards;pointer-events:none;z-index:-1}@keyframes fan-s{to{opacity:.72}}
.fan-c{display:block;width:100%;padding:0;border:0;background:none;text-align:inherit;cursor:pointer;transition:transform .45s cubic-bezier(.2,1.300,.35,1);border-radius:20px}.fan-c>*{pointer-events:none}.fan[data-press] .fan-c{transform:scale(.965)}.fan[data-on] .fan-c{transform:scale(.985)}
.fan-m{position:absolute;width:0;height:0;pointer-events:none}
.fan-r{position:absolute;width:46px;height:46px;margin:-23px;border-radius:50%;border:5px solid color-mix(in srgb,var(--fan-i) 34%,transparent)}
.fan-b{position:absolute;width:54px;height:54px;margin:-27px;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:var(--fan-p);color:var(--fan-i)!important;box-shadow:0 6px 18px -4px #00000059;cursor:pointer;pointer-events:auto;transform:translate(var(--x),var(--y));animation:fan-b .42s cubic-bezier(.2,1.400,.4,1) backwards;animation-delay:var(--d);transition:transform .28s cubic-bezier(.2,1.500,.4,1),background .12s,color .12s}.fan-b svg{width:25px;height:25px}@keyframes fan-b{from{transform:translate(0,0) scale(.3);opacity:0}}
.fan-b[data-on]{background:var(--fan-a);color:#fff!important;transform:translate(calc(var(--x)*1.140),calc(var(--y)*1.140)) scale(1.24)}
.fan-t{position:absolute;padding:8px 16px;border-radius:20px;background:var(--fan-i);color:var(--fan-p);font-size:17px;font-weight:650;white-space:nowrap;translate:-50% -50%;pointer-events:none}
@media (prefers-reduced-motion:reduce){.fan,.fan *{transition:none!important;animation:none!important}}
`;

export function Fan({ actions, onPick, label, children, hold = 320, reach = 88, ink = "#111113", paper = "#ffffff", accent = "#e0002d", className, style }: FanProps) {
  const root = useRef<HTMLDivElement>(null), timer = useRef(0), start = useRef<{ x: number; y: number } | null>(null), slid = useRef(false), skip = useRef(false);
  const [at, setAt] = useState<{ x: number; y: number; turn: number; dir: number; w: number } | null>(null);
  const [on, setOn] = useState(-1);
  const [press, setPress] = useState(false);

  // The buttons open towards the middle of the screen, so none ends up outside.
  const open = (cx: number, cy: number) => {
    const r = root.current!.getBoundingClientRect(), W = innerWidth, room = reach + 44;
    const side = cx < room ? 0 : cx > W - room ? 180 : cx < W / 2 ? -52 : -128;
    const turn = cy < room + 60 ? (side === 0 ? 40 : side === 180 ? 140 : cx < W / 2 ? 52 : 128) : side === 0 ? -30 : side === 180 ? -150 : side;
    setAt({ x: cx - r.left, y: cy - r.top, turn, dir: cx < W / 2 ? 1 : -1, w: r.width }); setOn(-1); setPress(false);
  };
  const step = Math.min(46, 150 / Math.max(1, actions.length - 1));
  const angle = (i: number, turn: number, dir: number) => ((turn + (i - (actions.length - 1) / 2) * step * dir) * Math.PI) / 180;
  const close = () => { setAt(null); setOn(-1); setPress(false); };
  const nearest = (cx: number, cy: number) => {
    const r = root.current!.getBoundingClientRect(), dx = cx - r.left - at!.x, dy = cy - r.top - at!.y, far = Math.hypot(dx, dy);
    if (far < reach * 0.45 || far > reach * 1.9) return -1;
    let best = -1, d = 0.5;
    actions.forEach((_, i) => { const a = angle(i, at!.turn, at!.dir), x = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a))); if (x < d) { d = x; best = i; } });
    return best;
  };
  const down = (e: PointerEvent) => {
    if (e.button || at) return;
    const x = e.clientX, y = e.clientY;
    start.current = { x, y }; slid.current = false; skip.current = false; setPress(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { skip.current = true; open(x, y); }, hold);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const live = useRef({ at, on, nearest, close, pick: onPick });
  useEffect(() => { live.current = { at, on, nearest, close, pick: onPick }; });
  useEffect(() => {
    const move = (e: globalThis.PointerEvent) => {
      const s = start.current, l = live.current;
      if (l.at) { if (!s && e.pointerType !== "mouse") return; const n = l.nearest(e.clientX, e.clientY); if (n >= 0) slid.current = true; setOn(n); return; }
      if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 9) { clearTimeout(timer.current); start.current = null; setPress(false); }
    };
    const up = () => {
      const l = live.current;
      clearTimeout(timer.current); setPress(false);
      // Letting go without having moved leaves the buttons there to be pressed.
      if (l.at && start.current && slid.current) { if (l.on >= 0) l.pick(actions[l.on]!.id); l.close(); }
      start.current = null;
    };
    const cancel = () => { clearTimeout(timer.current); start.current = null; setPress(false); };
    const still = (e: TouchEvent) => { if (live.current.at) e.preventDefault(); };
    const away = (e: globalThis.PointerEvent) => { if (live.current.at && !root.current!.contains(e.target as Node)) live.current.close(); };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", cancel); addEventListener("pointerdown", away); addEventListener("touchmove", still, { passive: false });
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", cancel); removeEventListener("pointerdown", away); removeEventListener("touchmove", still); };
  }, [actions]);
  const keys = (e: KeyboardEvent) => {
    if (!at) return;
    const n = actions.length;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") setOn((on + 1) % n);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") setOn((on - 1 + n) % n);
    else if ((e.key === "Enter" || e.key === " ") && on >= 0) { onPick(actions[on]!.id); close(); }
    else if (e.key === "Escape") close();
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  return (
    <div ref={root} data-on={at ? "" : undefined} data-press={press || undefined} onContextMenu={(e) => { e.preventDefault(); clearTimeout(timer.current); if (!at) { start.current = null; open(e.clientX, e.clientY); } }} onKeyDown={keys} className={`fan${className ? ` ${className}` : ""}`} style={{ "--fan-i": ink, "--fan-p": paper, "--fan-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-fan" precedence="default">{CSS}</style>
      {at ? <div className="fan-s" /> : null}
      <button type="button" className="fan-c" aria-haspopup="menu" aria-expanded={!!at} aria-label={`${label}. Open the menu`} onPointerDown={down} onClick={(e) => { if (skip.current) { skip.current = false; return; } if (at) return close(); if (e.detail === 0) { const r = root.current!.getBoundingClientRect(); open(r.left + r.width / 2, r.top + r.height / 2); setOn(0); } }}>{children}</button>
      {at ? (
        <div className="fan-m" role="menu" aria-label={label} style={{ left: at.x, top: at.y }}>
          <span className="fan-r" />
          {actions.map((a, i) => { const t = angle(i, at.turn, at.dir); return <button key={a.id} type="button" role="menuitem" tabIndex={-1} className="fan-b" data-on={i === on || undefined} aria-label={a.label} onClick={() => { onPick(a.id); close(); }} style={{ "--x": `${(Math.cos(t) * reach).toFixed(1)}px`, "--y": `${(Math.sin(t) * reach).toFixed(1)}px`, "--d": `${i * 26}ms` } as CSSProperties}>{a.icon}</button>; })}
          {on >= 0 ? <span className="fan-t" aria-live="polite" style={{ left: Math.max(60 - at.x, Math.min(at.w - 60 - at.x, 0)), top: (at.turn > 0 ? -1 : 1) * 62 }}>{actions[on]!.label}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
