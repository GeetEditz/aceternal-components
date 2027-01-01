"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type DripItem = { id: string; label: string; /** Shown small in front. Numbers by default. */ mark?: ReactNode; disabled?: boolean };

export type DripProps = {
  title: string;
  items: DripItem[];
  /** What is on the closed drop. */
  icon?: ReactNode;
  onSelect?: (item: DripItem) => void;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Across the closed drop. */
  size?: number;
  /** Across the open panel. */
  width?: number;
  /** Which edge of the button the panel keeps to. */
  align?: "center" | "left" | "right";
  ink?: string;
  paper?: string;
  /** 1 is normal, 2 is twice as fast. */
  speed?: number;
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
};

const ROW = 44;
const HEAD = 68;
const FOOT = 16;

const css = `
.drp{--drp-ink:#000;--drp-paper:#fff;position:relative;display:inline-block;width:var(--drp-s);height:var(--drp-s);color:var(--drp-paper);font-family:inherit;-webkit-font-smoothing:antialiased;z-index:1}
.drp[data-open]{z-index:30}
.drp[data-dark]{--drp-ink:#fff;--drp-paper:#0b0b0c}
.drp *{box-sizing:border-box}
.drp-g{position:absolute;top:0;pointer-events:none}
.drp-g i{position:absolute;background:var(--drp-ink)}
.drp button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.drp .drp-t{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;transition:opacity .2s .28s}
.drp-t svg{width:42%;height:42%;transition:scale .25s cubic-bezier(.2,1.4,.4,1)}
.drp-t:hover svg{scale:1.14}
.drp-t:active svg{scale:.9}
.drp[data-open] .drp-t{opacity:0;pointer-events:none;transition:opacity .09s}
.drp .drp-t:focus-visible{outline:2px solid #3b82f6;outline-offset:3px}
.drp-p{position:absolute;top:0;visibility:hidden;transition:visibility 0s .14s}
.drp[data-open] .drp-p{visibility:visible;transition:none}
.drp-h{position:absolute;left:24px;right:16px;top:20px;height:36px;display:flex;align-items:center;justify-content:space-between;font-size:16px;font-weight:550;letter-spacing:-.012em}
.drp .drp-x{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--drp-paper) 13%,transparent);transition:background-color .15s}
.drp .drp-x:hover{background:color-mix(in srgb,var(--drp-paper) 24%,transparent)}
.drp-x svg{width:16px;height:16px}
.drp-l{position:absolute;left:10px;right:10px;top:${HEAD}px;list-style:none;margin:0;padding:0}
.drp-l li,.drp-h{opacity:0;transition:opacity .09s}
.drp[data-open] .drp-h{opacity:1;transition:opacity .2s calc(.47s/var(--drp-v))}
.drp[data-open] .drp-l li{opacity:1;transition:opacity .24s calc((.53s + var(--i)*.055s)/var(--drp-v))}
.drp .drp-l button{display:flex;align-items:center;gap:14px;width:100%;height:${ROW}px;padding:0 15px;border-radius:14px;font-size:15px;color:color-mix(in srgb,var(--drp-paper) 78%,transparent);transition:background-color .15s,color .15s}
.drp .drp-l button:hover,.drp .drp-l button:focus-visible{background:color-mix(in srgb,var(--drp-paper) 10%,transparent);color:var(--drp-paper)}
.drp .drp-l button:disabled{opacity:.4;pointer-events:none}
.drp .drp-x:focus-visible,.drp .drp-l button:focus-visible{outline:2px solid color-mix(in srgb,var(--drp-paper) 60%,transparent);outline-offset:-2px}
.drp-l button>span{flex:none;width:18px;font-size:12px;font-variant-numeric:tabular-nums;color:color-mix(in srgb,var(--drp-paper) 46%,transparent)}
@media (prefers-reduced-motion:reduce){.drp *{transition-duration:0s!important;transition-delay:0s!important}}
`;

/* How far each part is at a moment: width of the body, lower edge of the body, lower edge of the drop, roundness. */
type Keys = [number, number][];
const OPEN = {
  w: [[0, 0], [90, 0.012], [150, 0.035], [200, 0.08], [240, 0.16], [285, 0.34], [330, 0.55], [375, 0.72], [425, 0.85], [490, 0.93], [570, 0.98], [680, 1]] as Keys,
  b: [[0, 0], [90, 0.05], [150, 0.2], [200, 0.38], [240, 0.51], [285, 0.68], [330, 0.81], [375, 0.89], [425, 0.95], [490, 0.98], [570, 0.995], [680, 1]] as Keys,
  d: [[0, 0], [60, 0.035], [100, 0.1], [140, 0.28], [180, 0.48], [220, 0.64], [260, 0.765], [310, 0.855], [375, 0.92], [440, 0.96], [540, 0.99], [680, 1]] as Keys,
  r: [[0, 1], [350, 1], [420, 0.72], [490, 0.4], [570, 0.14], [680, 0]] as Keys,
};
const SHUT = {
  w: [[0, 1], [45, 0.975], [90, 0.91], [140, 0.74], [185, 0.48], [235, 0.3], [285, 0.18], [335, 0.095], [390, 0.045], [460, 0.015], [560, 0]] as Keys,
  b: [[0, 1], [45, 0.97], [90, 0.88], [140, 0.66], [185, 0.39], [235, 0.22], [285, 0.12], [335, 0.06], [390, 0.03], [460, 0.01], [560, 0]] as Keys,
  d: [[0, 1], [45, 0.975], [90, 0.91], [140, 0.76], [185, 0.56], [235, 0.37], [285, 0.235], [335, 0.13], [390, 0.06], [460, 0.015], [560, 0]] as Keys,
  r: [[0, 0], [50, 0.5], [95, 1], [560, 1]] as Keys,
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

const Star = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 1.500c.9 6.300 4.200 9.600 10.500 10.500-6.300.9-9.600 4.200-10.500 10.500-.9-6.300-4.200-9.600-10.500-10.500C7.800 11.100 11.100 7.800 12 1.500z" /></svg>;

/** A round button that lets go of a drop. The drop falls, fills out and is the menu. */
export function Drip({ title, items, icon = Star, onSelect, defaultOpen = false, onOpenChange, size = 52, width = 276, align = "center", ink, paper, speed = 1, dark, className, style }: DripProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const goo = `drp${id.replace(/[^\w-]/g, "")}`;
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const wide = useRef(defaultOpen ? 1 : 0);
  const first = useRef(true);
  const keyed = useRef(false);
  const tall = HEAD + items.length * ROW + FOOT;
  const pad = 0;
  const left = align === "left" ? 0 : align === "right" ? size - width : (size - width) / 2;

  useEffect(() => {
    const [body, drop, neck] = [...layer.current!.querySelectorAll("i")] as unknown as [HTMLElement, HTMLElement, HTMLElement];
    const set = open ? OPEN : SHUT, end = open ? 680 : 560;
    const show = (t: number) => {
      const k = along(set.w, t), w = size + (width - size) * k, b = size + (tall - size) * along(set.b, t), d = size + (tall - size) * along(set.d, t);
      wide.current = k;
      const x = align === "left" ? 0 : align === "right" ? width - w : (width - w) / 2;
      const full = Math.min(w, b) / 2, r = 34 + (Math.max(34, full) - 34) * along(set.r, t), rr = Math.min(r, full);
      Object.assign(body.style, { left: `${pad + x}px`, top: `${pad}px`, width: `${w}px`, height: `${b}px`, borderRadius: `${rr}px` });
      const ds = Math.min(size * (1 + k * 0.5), w);
      Object.assign(drop.style, { left: `${pad + x + (w - ds) / 2}px`, top: `${pad + Math.max(0, d - ds)}px`, width: `${ds}px`, height: `${ds}px`, borderRadius: "50%" });
      /* Holds the two together, so the drop is drawn out of the body and not let go. */
      const nw = ds * 0.9, from = Math.max(size, b) / 2;
      Object.assign(neck.style, { left: `${pad + x + (w - nw) / 2}px`, top: `${pad + from}px`, width: `${nw}px`, height: `${Math.max(0, d - ds / 2 - from)}px` });
      panel.current!.style.clipPath = t >= end && open ? "none" : `inset(0 ${width - x - w}px ${Math.max(0, tall - b)}px ${x}px round ${rr}px)`;
    };
    if (first.current || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      first.current = false;
      show(end);
      return;
    }
    /* Turned round half way: go on from the same width. */
    let skip = 0;
    while (skip < end && (open ? along(set.w, skip) < wide.current - 0.004 : along(set.w, skip) > wide.current + 0.004)) skip += 6;
    const start = performance.now();
    let raf = requestAnimationFrame(function step(now) {
      const t = skip + Math.max(0, now - start) * speed;
      show(Math.min(end, t));
      if (t < end) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, size, width, tall, align, speed]);

  const back = useRef(false);
  const turn = (next: boolean) => {
    if (next === open) return;
    back.current = !next && !!root.current?.contains(document.activeElement);
    setOpen(next);
    onOpenChange?.(next);
  };
  useEffect(() => {
    if (!open) {
      if (back.current) root.current?.querySelector<HTMLElement>(".drp-t")?.focus({ preventScroll: true });
      back.current = false;
      return;
    }
    if (keyed.current) panel.current?.querySelector<HTMLElement>("li button:not(:disabled)")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) { setOpen(false); onOpenChange?.(false); } };
    // Only an Escape from in here, or from nowhere in particular. Others belong to somebody else.
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && (e.target === document.body || root.current?.contains(e.target as Node))) { back.current = true; setOpen(false); onOpenChange?.(false); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open, onOpenChange]);

  const keys = (e: React.KeyboardEvent) => {
    if (!open) return;
    const d = { ArrowDown: 1, ArrowUp: -1, Home: 1, End: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const all = [...panel.current!.querySelectorAll<HTMLElement>("li button:not(:disabled)")], n = all.length;
    const now = all.indexOf(document.activeElement as HTMLElement);
    const i = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : now < 0 ? (d > 0 ? 0 : n - 1) : (now + d + n) % n;
    all[i]?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={root}
      className={`drp${className ? ` ${className}` : ""}`}
      data-open={open ? "" : undefined}
      data-dark={dark ? "" : undefined}
      onKeyDown={keys}
      style={{ "--drp-s": `${size}px`, "--drp-v": speed, ...(ink && { "--drp-ink": ink }), ...(paper && { "--drp-paper": paper }), ...style } as CSSProperties}
    >
      <style href="drip" precedence="default">{css}</style>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <filter id={goo} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={size / 8} /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -11.5" />
        </filter>
      </svg>
      <div ref={layer} className="drp-g" style={{ left: left - pad, top: -pad, width: width + pad * 2, height: tall + pad * 2, filter: `url(#${goo})` }} aria-hidden><i /><i /><i /></div>
      <button type="button" className="drp-t" aria-label={title} aria-haspopup="menu" aria-expanded={open} aria-controls={id} inert={open} onClick={(e) => { keyed.current = e.detail === 0 && e.currentTarget === document.activeElement; turn(true); }}>{icon}</button>
      <div ref={panel} id={id} className="drp-p" inert={!open} style={{ left, width, height: tall }}>
        <div className="drp-h">
          <span>{title}</span>
          <button type="button" className="drp-x" aria-label="Close" onClick={() => turn(false)}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" aria-hidden><path d="m4 4 8 8M12 4l-8 8" /></svg>
          </button>
        </div>
        <ul className="drp-l" role="menu" aria-label={title}>
          {items.map((it, i) => (
            <li key={it.id} role="none" style={{ "--i": i } as CSSProperties}>
              <button type="button" role="menuitem" disabled={it.disabled} onClick={() => { onSelect?.(it); turn(false); }}>
                <span aria-hidden>{it.mark ?? String(i + 1).padStart(2, "0")}</span>{it.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
