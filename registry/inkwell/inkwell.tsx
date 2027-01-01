"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export type InkwellProps = {
  /** What can be found. */
  items: string[];
  placeholder?: string;
  defaultValue?: string;
  /** A line was chosen, or the arrow or Enter was pressed. */
  onSearch?: (text: string) => void;
  onType?: (text: string) => void;
  /** Your own filter. */
  match?: (items: string[], text: string) => string[];
  /** Most lines shown. */
  max?: number;
  /** Said when nothing fits. */
  empty?: string;
  /** Widest the bar may get. */
  width?: number;
  ink?: string;
  paper?: string;
  /** 1 is normal, 2 is twice as fast. */
  speed?: number;
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
};

const BAR = 60;
const GO = 56;
const GAP = 18;
const ROW = 48;
const PAD = 0;

const css = `
.ink{--ink-ink:#000;--ink-paper:#fff;position:relative;box-sizing:border-box;width:100%;height:${BAR}px;color:var(--ink-paper);font-family:inherit;font-size:16px;-webkit-font-smoothing:antialiased;z-index:1}
.ink[data-open]{z-index:30}
.ink[data-dark]{--ink-ink:#fff;--ink-paper:#0b0b0c}
.ink *{box-sizing:border-box}
.ink-g{position:absolute;left:${-PAD}px;right:${-PAD}px;top:${-PAD}px;pointer-events:none}
.ink-g i{position:absolute;background:var(--ink-ink)}
.ink-b{position:absolute;top:0;left:0;height:${BAR}px;display:flex;align-items:center;cursor:text}
.ink-b>svg{flex:none;width:18px;height:18px;margin:0 14px 0 23px;opacity:.85}
.ink input{all:unset;flex:1;min-width:0;height:100%;color:inherit;caret-color:currentColor;letter-spacing:-.005em}
.ink input::placeholder{color:color-mix(in srgb,var(--ink-paper) 46%,transparent);opacity:1}
.ink input::-webkit-search-cancel-button{display:none}
.ink button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;border-radius:50%;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.ink button:focus-visible{outline:2px solid color-mix(in srgb,var(--ink-paper) 60%,transparent);outline-offset:-3px}
.ink .ink-x{flex:none;width:34px;height:34px;margin:0 13px 0 8px;background:color-mix(in srgb,var(--ink-paper) 13%,transparent);transition:opacity .15s,scale .25s cubic-bezier(.2,1.4,.4,1),background-color .15s}
.ink .ink-x:hover{background:color-mix(in srgb,var(--ink-paper) 24%,transparent)}
.ink .ink-x[inert]{opacity:0;scale:.6;margin-left:-34px}
.ink-x svg{width:15px;height:15px}
.ink .ink-go{position:absolute;top:${(BAR - GO) / 2}px;left:0;width:${GO}px;height:${GO}px;opacity:0;transition:opacity .09s}
.ink[data-open] .ink-go{opacity:1;transition:opacity .15s .05s}
.ink-go svg{width:20px;height:20px;transition:translate .25s cubic-bezier(.2,1.4,.4,1)}
.ink-go:hover svg{translate:2px 0}
.ink-l{position:absolute;left:0;top:${BAR}px;margin:0;padding:0;list-style:none;visibility:hidden;transition:visibility 0s .1s}
.ink[data-open] .ink-l{visibility:visible;transition:none}
.ink-l li{display:flex;align-items:center;height:${ROW - 4}px;margin:0 10px 4px;padding:0 14px;border-radius:13px;font-size:15px;color:color-mix(in srgb,var(--ink-paper) 76%,transparent);opacity:0;cursor:pointer;transition:opacity .08s,background-color .12s,color .12s}
.ink-l li>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ink[data-open] .ink-l li{opacity:1;transition:opacity .2s calc((.15s + var(--i)*.035s)/var(--ink-v)),background-color .12s,color .12s}
.ink-l li[aria-selected=true]{background:color-mix(in srgb,var(--ink-paper) 11%,transparent);color:var(--ink-paper)}
.ink-l li[data-none]{cursor:default;color:color-mix(in srgb,var(--ink-paper) 50%,transparent)}
@media (prefers-reduced-motion:reduce){.ink *{transition-duration:0s!important;transition-delay:0s!important}}
`;

/* How far each part is at a moment. h and w are the pool under the bar, r its roundness, x the way to the left, g the arrow. */
type Keys = [number, number][];
const OPEN = {
  h: [[0, 0], [45, 0.05], [90, 0.34], [130, 0.72], [175, 0.92], [230, 0.985], [300, 1], [420, 1]] as Keys,
  w: [[0, 0.72], [90, 0.82], [130, 0.885], [175, 0.94], [230, 0.975], [300, 0.993], [420, 1]] as Keys,
  r: [[0, 1], [130, 1], [175, 0.72], [230, 0.34], [300, 0.1], [420, 0]] as Keys,
  x: [[0, 0], [50, 0.25], [95, 0.68], [140, 0.89], [200, 0.975], [280, 1], [420, 1]] as Keys,
  g: [[0, 0], [60, 0.18], [105, 0.6], [150, 0.86], [205, 0.97], [280, 1], [420, 1]] as Keys,
};
const SHUT = {
  h: [[0, 1], [60, 0.97], [110, 0.85], [155, 0.6], [200, 0.34], [245, 0.19], [290, 0.1], [340, 0.045], [400, 0.015], [480, 0]] as Keys,
  w: [[0, 1], [60, 0.96], [110, 0.92], [155, 0.86], [200, 0.78], [245, 0.72], [290, 0.68], [480, 0.66]] as Keys,
  r: [[0, 0], [45, 0.6], [85, 1], [480, 1]] as Keys,
  x: [[0, 1], [60, 0.98], [110, 0.86], [160, 0.62], [215, 0.36], [270, 0.17], [330, 0.06], [400, 0.01], [480, 0]] as Keys,
  g: [[0, 1], [60, 0.95], [110, 0.78], [155, 0.56], [200, 0.36], [250, 0.18], [310, 0.06], [380, 0.01], [480, 0]] as Keys,
};

function along(keys: Keys, t: number) {
  const n = keys.length - 1, T = (i: number) => keys[i]![0], V = (i: number) => keys[i]![1];
  if (t <= T(0)) return V(0);
  if (t >= T(n)) return V(n);
  let i = 0;
  while (t > T(i + 1)) i++;
  const d = T(i + 1) - T(i);
  const slope = (j: number) => (V(j + 1) - V(j)) / (T(j + 1) - T(j));
  const lean = (j: number) => {
    if (j <= 0 || j >= n) return 0;
    const l = slope(j - 1), r = slope(j);
    return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  };
  const u = (t - T(i)) / d, u2 = u * u, u3 = u2 * u;
  return V(i) * (2 * u3 - 3 * u2 + 1) + d * lean(i) * (u3 - 2 * u2 + u) + V(i + 1) * (3 * u2 - 2 * u3) + d * lean(i + 1) * (u3 - u2);
}

const some = (items: string[], text: string) => {
  const q = text.trim().toLowerCase();
  return q ? items.filter((i) => i.toLowerCase().includes(q)) : items;
};

/** A search bar of ink. Press it and the results pour out below, while the arrow pinches off at the side. */
export function Inkwell({ items, placeholder = "Search", defaultValue = "", onSearch, onType, match = some, max = 5, empty = "Nothing found", width = 340, ink, paper, speed = 1, dark, className, style }: InkwellProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(defaultValue);
  const [mark, setMark] = useState(-1);
  const id = useId();
  const goo = `ink${id.replace(/[^\w-]/g, "")}`;
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const go = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const found = match(items, text).slice(0, max);
  const rows = Math.max(1, found.length);
  const want = useRef({ open: false, rows, speed, width, peek: 0 });
  const wake = useRef<() => void>(() => {});
  const room = max * ROW + 16;

  useEffect(() => {
    const el = root.current!, [top, pool, dot, neck] = [...layer.current!.querySelectorAll("i")] as unknown as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, last = 0, t = 1e4, was = false, h = 0, vh = 0, peek = 0, x = 0;
    const box = (e: HTMLElement, l: number, y: number, w: number, hh: number, r: number) =>
      Object.assign(e.style, { left: `${PAD + l}px`, top: `${PAD + y}px`, width: `${Math.max(0, w)}px`, height: `${Math.max(0, hh)}px`, borderRadius: `${r}px` });
    const show = () => {
      const now = want.current, W = el.clientWidth, set = was ? OPEN : SHUT;
      const shut = Math.min(now.width, W), wide = Math.min(now.width, W - GO - GAP);
      x = along(set.x, t);
      const g = along(set.g, t), p = along(set.h, t);
      const w = shut + (wide - shut) * x, l0 = (W - shut) / 2, l1 = (W - wide - GO - GAP) / 2, l = l0 + (l1 - l0) * x;
      const full = h, hh = p * full + peek * (1 - p);
      const pw = w * along(set.w, t), r0 = Math.min(pw, hh + 20) / 2, r = 30 + (Math.max(30, r0) - 30) * along(set.r, t);
      /* Flat against the bar at the end, a little below its middle before that. */
      const join = 1 - along(set.r, t);
      const y = BAR - 20 - join * 10;
      box(top, l, 0, w, BAR, BAR / 2);
      box(pool, l + (w - pw) / 2, y, pw, BAR - y + hh, Math.min(r, pw / 2, (BAR - y + hh) / 2));
      const flat = join > 0.5 ? (1 - join) * 2 : 1;
      pool.style.borderTopLeftRadius = pool.style.borderTopRightRadius = `${Math.min(r, pw / 2, (BAR - y + hh) / 2) * flat}px`;
      pool.style.visibility = hh < 0.3 ? "hidden" : "visible";
      const gx = l + w - GO - 2 + g * (GO + GAP + 2);
      box(dot, gx, (BAR - GO) / 2, GO, GO, GO / 2);
      const pinch = Math.max(0, 1 - g / 0.9) * 30;
      box(neck, l + w - 30, BAR / 2 - pinch / 2, gx + GO / 2 - l - w + 30, pinch, pinch / 2);
      bar.current!.style.transform = `translateX(${l}px)`;
      bar.current!.style.width = `${w}px`;
      go.current!.style.transform = `translateX(${gx}px)`;
      list.current!.style.transform = `translateX(${l}px)`;
      list.current!.style.width = `${w}px`;
      list.current!.style.clipPath = `inset(0 ${(w - pw) / 2}px ${Math.max(0, list.current!.offsetHeight - hh)}px)`;
    };
    const step = (at: number) => {
      raf = 0;
      const now = want.current, dt = Math.min(40, at - (last || at - 16));
      last = at;
      const goal = now.rows * ROW + 12;
      if (now.open !== was) {
        /* Turned round half way: go on from the same place. */
        was = now.open;
        const set = was ? OPEN : SHUT;
        t = 0;
        while (t < 480 && (was ? along(set.x, t) < x - 0.004 : along(set.x, t) > x + 0.004)) t += 5;
        if (was && x < 0.02) { h = goal; vh = 0; }
      }
      t += dt * now.speed;
      if (calm.matches) { t = 1e4; h = goal; vh = 0; peek = 0; }
      for (let i = 0; i < 4; i++) { const s = (dt / 4000) * now.speed; vh += ((was ? goal : h) - h) * 520 * s - vh * 40 * s; h += vh * s; }
      const lift = was ? 0 : now.peek;
      peek += (lift - peek) * (1 - Math.exp(-dt / 70));
      show();
      if (t < 500 || Math.abs(goal - h) > 0.2 && was || Math.abs(vh) > 1 || Math.abs(lift - peek) > 0.1) raf = requestAnimationFrame(step);
      else last = 0;
    };
    wake.current = () => { if (!raf) raf = requestAnimationFrame(step); };
    const ro = new ResizeObserver(show);
    ro.observe(el);
    show();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); wake.current = () => {}; };
  }, []);

  useEffect(() => { Object.assign(want.current, { open, rows, speed, width }); wake.current(); }, [open, rows, speed, width]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const peek = (v: number) => { want.current.peek = v; wake.current(); };
  const type = (v: string) => { setText(v); setMark(-1); setOpen(true); onType?.(v); };
  const search = (v: string) => { const s = v.trim(); if (!s) { field.current?.focus({ preventScroll: true }); return; } setText(s); setMark(-1); setOpen(false); peek(0); onSearch?.(s); };
  /* The arrow takes the first line, as long as something was typed. */
  const send = () => search(mark >= 0 ? found[mark] ?? text : text.trim() ? found[0] ?? text : "");
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      const n = found.length, d = e.key === "ArrowDown" ? 1 : -1;
      if (n) setMark(mark < 0 ? (d > 0 ? 0 : n - 1) : (mark + d + n) % n);
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); if (open) send(); else setOpen(true); }
    else if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); setMark(-1); }
  };

  return (
    <div
      ref={root}
      role="search"
      className={`ink${className ? ` ${className}` : ""}`}
      data-open={open ? "" : undefined}
      data-dark={dark ? "" : undefined}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
      style={{ "--ink-v": speed, ...(ink && { "--ink-ink": ink }), ...(paper && { "--ink-paper": paper }), ...style } as CSSProperties}
    >
      <style href="inkwell" precedence="default">{css}</style>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <filter id={goo} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="6.500" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -11.5" />
        </filter>
      </svg>
      <div ref={layer} className="ink-g" style={{ height: BAR + room + PAD * 2, filter: `url(#${goo})` }} aria-hidden><i /><i /><i /><i /></div>
      <ul ref={list} id={id} className="ink-l" role="listbox" aria-label={placeholder}>
        {found.map((it, i) => (
          <li key={it} id={`${id}-${i}`} role="option" aria-selected={i === mark} style={{ "--i": i } as CSSProperties} onPointerMove={() => { if (mark !== i) setMark(i); }} onPointerLeave={() => setMark(-1)} onPointerDown={(e) => e.preventDefault()} onClick={() => search(it)}><span>{it}</span></li>
        ))}
        {!found.length && <li data-none="" role="presentation" style={{ "--i": 0 } as CSSProperties}><span>{empty}</span></li>}
      </ul>
      <div ref={bar} className="ink-b" onPointerEnter={(e) => { if (e.pointerType === "mouse") peek(5); }} onPointerLeave={() => peek(0)} onClick={(e) => { if (!(e.target as Element).closest("button")) { field.current?.focus({ preventScroll: true }); setOpen(true); } }}>
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" aria-hidden><circle cx="7.700" cy="7.700" r="5.700" /><path d="m12 12 4 4" /></svg>
        <input ref={field} type="search" value={text} placeholder={placeholder} aria-label={placeholder} role="combobox" aria-expanded={open} aria-controls={id} aria-autocomplete="list" aria-activedescendant={open && mark >= 0 ? `${id}-${mark}` : undefined} autoComplete="off" spellCheck={false} enterKeyHint="search" onChange={(e) => type(e.target.value)} onKeyDown={keys} />
        <button type="button" className="ink-x" aria-label="Clear" inert={!text} onClick={() => { type(""); field.current?.focus({ preventScroll: true }); }}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" aria-hidden><path d="m4 4 8 8M12 4l-8 8" /></svg>
        </button>
      </div>
      <button ref={go} type="button" className="ink-go" aria-label="Search" inert={!open} onPointerDown={(e) => e.preventDefault()} onClick={send}>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3.500 10h13M11.500 5l5 5-5 5" /></svg>
      </button>
    </div>
  );
}
