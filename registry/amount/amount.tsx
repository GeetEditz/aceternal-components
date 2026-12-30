"use client";

/*
  Amount: a big number and its keys. Digits drop into place, the whole line makes room as it grows, commas slide along,
  and a number that is too high shakes its head. Then hold the button to send it.

  The idea comes from the money screen of Cash App. This is an independent version, with no code of theirs.
  Self-contained: React only.
*/

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type AmountProps = {
  /** The number as typed, such as "24.50". Leave it out and it remembers. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** The most it takes. */
  max?: number;
  /** Before the number. */
  sign?: string;
  /** On the button. */
  action: ReactNode;
  /** Called when the button has been held to the end. */
  onSend?: (amount: number) => void;
  /** Shown once it is sent. */
  done?: ReactNode;
  /** Above the number. */
  children?: ReactNode;
  /** Shown when the number is too high. */
  tooMuch?: string;
  /** How long to hold, in milliseconds. */
  hold?: number;
  /** Behind everything, and on top of it. */
  background?: string;
  ink?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.amt{position:relative;width:100%;max-width:400px;overflow:hidden;border-radius:44px;background:var(--amt-b);color:var(--amt-i);font-family:inherit;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:none;padding:28px 24px 24px;box-sizing:border-box}
.amt button{all:unset;box-sizing:border-box;cursor:pointer}
.amt-n{position:relative;height:150px;display:grid;place-items:center;margin:0 -8px}
.amt-l{display:flex;align-items:flex-start;font-size:92px;line-height:1;font-weight:780;letter-spacing:-.055em;font-variant-numeric:tabular-nums;transform-origin:50% 50%;will-change:transform;white-space:nowrap}
.amt-l i{font-style:normal;display:inline-block;will-change:transform}
.amt-l i[data-s]{font-size:.5em;margin:.16em .06em 0 0;letter-spacing:0}
.amt-e{position:absolute;bottom:0;left:0;right:0;text-align:center;font-size:16px;font-weight:600;opacity:0;transition:opacity .2s}
.amt-k{display:grid;grid-template-columns:repeat(3,1fr);margin:6px 0 16px}
.amt .amt-k button{height:66px;display:grid;place-items:center;font-size:28px;font-weight:650;position:relative;border-radius:24px}
.amt-k button::before{content:"";position:absolute;inset:3px 12px;border-radius:30px;background:currentColor;opacity:0;transform:scale(.7);transition:opacity .35s,transform .35s}
.amt-k button[data-hit]::before{opacity:.15;transform:none;transition-duration:.04s}
.amt-k span{transition:transform .35s cubic-bezier(.3,1.8,.4,1)}
.amt-k button[data-hit] span{transform:scale(1.26);transition-duration:.06s}
.amt-k svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;display:block}
.amt :focus-visible{outline:3px solid currentColor;outline-offset:-4px}
.amt .amt-g{position:relative;width:100%;height:64px;border-radius:32px;overflow:hidden;display:grid;place-items:center;text-align:center;font-size:19px;font-weight:700;letter-spacing:-.02em;background:color-mix(in srgb,var(--amt-i) 20%,transparent);touch-action:none;transition:transform .3s cubic-bezier(.3,1.4,.5,1),opacity .2s}
.amt-g[data-off]{opacity:.5;cursor:default}
.amt-g[data-press]{transform:scale(.975)}
.amt-g span{grid-area:1/1;width:100%;height:100%;display:grid;place-items:center}
.amt-g span+span{background:var(--amt-i);color:var(--amt-b);clip-path:inset(0 calc(100% - var(--p,0)*100%) 0 0)}
.amt-o{position:absolute;inset:0;display:grid;place-items:center;text-align:center;background:var(--amt-i);color:var(--amt-b);clip-path:circle(0 at 50% calc(100% - 56px));transition:clip-path .7s cubic-bezier(.3,.9,.2,1);visibility:hidden}
.amt[data-sent] .amt-o{clip-path:circle(150% at 50% calc(100% - 56px));visibility:visible}
.amt-o svg{width:92px;height:92px;fill:none;stroke:currentColor;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 auto 14px}
.amt-o path{stroke-dasharray:80;stroke-dashoffset:80}
.amt[data-sent] .amt-o path{transition:stroke-dashoffset .5s .35s cubic-bezier(.4,0,.2,1);stroke-dashoffset:0}
.amt-o b{display:block;font-size:44px;line-height:1.1;font-weight:780;letter-spacing:-.05em}
.amt-o div div{font-size:17px;font-weight:600;margin-top:6px}
.amt-a{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(prefers-reduced-motion:reduce){.amt *,.amt *::before{transition-duration:.01ms!important;transition-delay:0s!important}}
`;

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];
const group = (v: string) => { const [a, b] = (v || "0").split("."); return a!.replace(/\B(?=(\d{3})+$)/g, ",") + (b === undefined ? "" : `.${b}`); };
/** Every character with a name that stays with it: digits by place from the left, commas by place from the right. */
const cells = (v: string) => { const t = [...group(v)]; let d = 0; const n = t.filter((c) => c !== ",").length; return t.map((c) => (c === "," ? { c, id: `,${n - d}` } : { c, id: v ? `${d++}` : "zero" })); };

export function Amount({ value, defaultValue = "", onChange, max = 10000, sign = "$", action, onSend, done = "Sent", children, tooMuch, hold = 700, background = "#00b85c", ink = "#fff", className, style }: AmountProps) {
  const [own, setOwn] = useState(defaultValue);
  const v = value ?? own;
  const root = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), line = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null), note = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);
  const was = useRef(new Map<string, { x: number; c: string }>());
  const size = useRef(1);
  const timers = useRef<number[]>([]);
  const held = useRef(0);
  const n = Number(v || 0);

  useEffect(() => { const t = timers.current; return () => { t.forEach(clearTimeout); cancelAnimationFrame(held.current); }; }, []);

  // Everything already there slides to its new place; a new digit drops in.
  useLayoutEffect(() => {
    const l = line.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = l.offsetWidth, room = box.current!.clientWidth, k = Math.min(1, (room - 6) / wide), k0 = size.current;
    const mid = wide / 2, next = new Map<string, { x: number; c: string }>(), first = was.current.size === 0;
    l.querySelectorAll<HTMLElement>("i").forEach((el) => {
      const id = el.dataset.id!, x = (el.offsetLeft - l.offsetLeft - mid), old = was.current.get(id), c = el.textContent ?? "";
      next.set(id, { x, c });
      if (first || still) return;
      const ease = "cubic-bezier(.25,1.35,.4,1)";
      if (old && old.c === c) { if (Math.abs(old.x * k0 - x * k) > 0.5) el.animate([{ transform: `translateX(${(old.x * k0) / k - x}px)` }, { transform: "none" }], { duration: 380, easing: ease }); } else if (id[0] !== ",") el.animate([{ transform: "translateY(-46%) scale(.7)", opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: "none", opacity: 1 }], { duration: 420, easing: ease });
      else el.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: ease });
    });
    l.style.transform = `scale(${k})`;
    if (!first && !still && k !== k0) l.animate([{ transform: `scale(${k0})` }, { transform: `scale(${k})` }], { duration: 380, easing: "cubic-bezier(.25,1.2,.4,1)" });
    was.current = next;
    size.current = k;
  }, [v]);

  const no = useCallback((why?: string) => {
    box.current?.animate([0, -13, 11, -8, 5, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: "ease-out" });
    navigator.vibrate?.(20);
    if (note.current && why) { note.current.textContent = why; note.current.style.opacity = "1"; timers.current.push(window.setTimeout(() => { if (note.current) note.current.style.opacity = "0"; }, 1500)); }
  }, []);
  const hit = (k: string) => {
    if (sent) return;
    const b = root.current?.querySelector<HTMLElement>(`[data-key="${k}"]`);
    if (b) { b.dataset.hit = ""; timers.current.push(window.setTimeout(() => delete b.dataset.hit, 110)); }
    let t = v;
    if (k === "back") { if (!v) { no(); return; } t = v.slice(0, -1); if (t === "0") t = ""; }
    else if (k === ".") { if (v.includes(".")) { no(); return; } t = `${v || "0"}.`; }
    else {
      if (v.includes(".") && v.split(".")[1]!.length === 2) { no(); return; }
      if (!v && k === "0") { no(); return; }
      t = v + k;
      if (Number(t) > max) { no(tooMuch ?? `Up to ${sign}${max.toLocaleString("en")}`); return; }
    }
    if (value === undefined) setOwn(t);
    onChange?.(t);
  };

  const down = (e?: PointerEvent) => {
    if (sent || held.current) return;
    if (!n) { no(); return; }
    if (e) { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); }
    const b = go.current!, t0 = performance.now();
    b.dataset.press = "";
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / hold);
      b.style.setProperty("--p", String(p));
      if (p < 1) { held.current = requestAnimationFrame(tick); return; }
      held.current = 0;
      delete b.dataset.press;
      setSent(true);
      navigator.vibrate?.([10, 40, 20]);
      onSend?.(n);
      timers.current.push(window.setTimeout(() => { b.style.setProperty("--p", "0"); setSent(false); if (value === undefined) setOwn(""); onChange?.(""); }, 2300));
    };
    held.current = requestAnimationFrame(tick);
  };
  const up = () => {
    const b = go.current!;
    if (!held.current) return;
    cancelAnimationFrame(held.current);
    held.current = 0;
    delete b.dataset.press;
    const p = Number(b.style.getPropertyValue("--p") || 0), t0 = performance.now();
    const back = (now: number) => { const q = Math.max(0, p - (now - t0) / 260); if (held.current) return; b.style.setProperty("--p", String(q)); if (q > 0) requestAnimationFrame(back); };
    requestAnimationFrame(back);
  };

  return (
    <div ref={root} className={`amt${className ? ` ${className}` : ""}`} data-sent={sent || undefined} tabIndex={0} role="group" aria-label="Amount" style={{ "--amt-b": background, "--amt-i": ink, ...style } as CSSProperties}
      onKeyDown={(e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key === "Backspace" ? "back" : e.key === "," ? "." : e.key; if (KEYS.includes(k)) { e.preventDefault(); hit(k); } }}>
      <style href="aceternal-amount" precedence="medium">{CSS}</style>
      {children}
      <div ref={box} className="amt-n">
        <div ref={line} className="amt-l" aria-hidden><i data-s data-id="sign">{sign}</i>{cells(v).map(({ c, id }) => <i key={id} data-id={id}>{c}</i>)}</div>
        <div ref={note} className="amt-e" role="status" />
      </div>
      <div className="amt-a" aria-live="polite">{sign}{group(v)}</div>
      <div className="amt-k">
        {KEYS.map((k) => <button key={k} type="button" data-key={k} aria-label={k === "back" ? "Delete" : k === "." ? "Point" : k} onPointerDown={(e) => { if (!e.button) hit(k); }} onClick={(e) => { if (e.detail === 0) hit(k); }}><span>{k === "back" ? <svg aria-hidden viewBox="0 0 24 24"><path d="M20 12H5M11 5.500 4.500 12l6.500 6.500" /></svg> : k}</span></button>)}
      </div>
      <button ref={go} type="button" className="amt-g" data-off={!n || undefined} aria-label={typeof action === "string" ? action : undefined} onPointerDown={down} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); down(); } }} onKeyUp={up} onBlur={up} onContextMenu={(e) => e.preventDefault()}><span>{action}</span><span aria-hidden>{action}</span></button>
      <div className="amt-o" role="status">{sent && <div><svg aria-hidden viewBox="0 0 60 60"><path d="M12 32l13 13 24-28" /></svg><b>{sign}{group(v)}</b><div>{done}</div></div>}</div>
    </div>
  );
}
