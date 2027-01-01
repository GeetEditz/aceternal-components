"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type MeldTab = { id: string; label: ReactNode; disabled?: boolean };

export type MeldProps = {
  tabs: MeldTab[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** What the group of tabs is for. */
  label?: string;
  /** Height of the bar. */
  height?: number;
  /** Widest the bar may get. */
  width?: number;
  /** Colour of the liquid, and of the words on it. */
  ink?: string;
  paper?: string;
  /** 1 is normal, 2 is twice as fast. */
  speed?: number;
  dark?: boolean;
  /** Id of the panel each tab opens, for screen readers. */
  panel?: (id: string) => string;
  className?: string;
  style?: CSSProperties;
};

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

const css = `
.mld{--mld-track:linear-gradient(#ebe8e2,#e5dfd7);--mld-rest:#1d1c1a;--mld-ink:#000;--mld-paper:#fff;box-sizing:border-box;position:relative;width:100%;height:var(--mld-h);padding:0 4px;border-radius:999px;background:var(--mld-track);font-family:inherit;font-size:15px;font-weight:500;letter-spacing:-.005em;-webkit-font-smoothing:antialiased;user-select:none;-webkit-user-select:none}
.mld[data-dark]{--mld-track:linear-gradient(#232326,#1c1c1f);--mld-rest:#c9c9ce;--mld-ink:#fff;--mld-paper:#0b0b0c}
.mld-g{position:absolute;inset:4px;pointer-events:none}
.mld-g i{position:absolute;left:0;top:0;height:100%;border-radius:999px;background:var(--mld-ink)}
.mld-r{position:absolute;inset:4px;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
.mld-r>*{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;padding:0 10px;white-space:nowrap;overflow:hidden;color:var(--mld-rest);border-radius:999px;-webkit-tap-highlight-color:transparent}
.mld-r>button{cursor:pointer;touch-action:manipulation}
.mld-r>button:disabled{cursor:default;opacity:.38}
.mld-r>button:focus-visible{outline:2px solid #3b82f6;outline-offset:2px}
.mld-r svg{width:1.15em;height:1.15em;flex:none}
.mld-w{pointer-events:none}
.mld-w>*{color:var(--mld-paper)}
`;

/* Where the two edges are, in milliseconds and parts of the way. The far edge pulls in first, then the near one shoots out. */
type Keys = [number, number][];
const BACK: Keys = [[0, 0], [60, 0.03], [110, 0.1], [150, 0.27], [190, 0.44], [240, 0.54], [290, 0.68], [340, 0.84], [400, 0.94], [480, 0.985], [600, 1]];
const FRONT: Keys = [[0, 0], [120, 0], [160, 0.12], [205, 0.4], [250, 0.62], [300, 0.82], [350, 0.925], [410, 0.975], [500, 1], [600, 1]];

/** Smooth value of a list of keys. */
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

/** Tabs with a drop of ink for a thumb. It stretches, thins in the middle and flows over to the one you press. */
export function Meld({ tabs, value, defaultValue, onChange, label, height = 52, width = 300, ink, paper, speed = 1, dark, panel, className, style }: MeldProps) {
  const [own, setOwn] = useState(defaultValue ?? tabs[0]?.id);
  const on = value ?? own;
  const at = Math.max(0, tabs.findIndex((t) => t.id === on));
  const count = tabs.length;
  const goo = `mld${useId().replace(/[^\w-]/g, "")}`;
  const layer = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const edge = useRef<{ l: number; r: number } | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  useIso(() => {
    const g = layer.current!, [tail, neck, head] = [...g.querySelectorAll("i")] as unknown as [HTMLElement, HTMLElement, HTMLElement];
    const put = (e: HTMLElement, l: number, r: number) => { e.style.left = `${l}px`; e.style.width = `${Math.max(0, r - l)}px`; };
    const W = () => g.offsetWidth;
    /* Edges are kept as parts of the bar, so a change of size does not matter. */
    const to = { l: at / count, r: (at + 1) / count };
    const from = edge.current ?? to;
    const right = to.l >= from.l;
    const show = (l: number, r: number, t: number) => {
      edge.current = { l, r };
      const w = W(), h = g.offsetHeight, L = l * w, R = r * w;
      if (t >= 600) { put(tail, L, R); put(head, L, R); put(neck, L, R); neck.style.height = "0"; }
      else {
        const thin = Math.min(1, Math.max(0, (t - 110) / 75));
        /* Seen in the direction of travel, so going left is the same thing mirrored. */
        const a = right ? L : w - R, b = right ? R : w - L;
        const goal = right ? to.l * w : w - to.r * w, was = right ? from.r * w : w - from.l * w;
        const tailEnd = Math.max(a + h, Math.min(b, was + (a + h - was) * thin));
        const headStart = Math.max(a, Math.min(b - h, goal));
        const set = (e: HTMLElement, x: number, y: number) => (right ? put(e, x, y) : put(e, w - y, w - x));
        set(tail, a, Math.min(b, tailEnd));
        set(head, headStart, b);
        set(neck, a + h / 2, b - h / 2);
        const tall = h * (1 - 0.46 * thin);
        neck.style.height = `${tall}px`;
        neck.style.top = `${(h - tall) / 2}px`;
      }
      words.current!.style.clipPath = `inset(0 ${w - R + 1}px 0 ${L + 1}px round ${h / 2}px)`;
    };
    const ro = new ResizeObserver(() => { const e = edge.current; if (e && e.l === to.l && e.r === to.r) show(to.l, to.r, 600); });
    ro.observe(g);
    const same = Math.abs(from.l - to.l) < 1e-4 && Math.abs(from.r - to.r) < 1e-4;
    if (same || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(to.l, to.r, 600);
      return () => ro.disconnect();
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.max(0, now - start) * speed;
      const back = along(BACK, t), front = along(FRONT, t);
      const l = from.l + (to.l - from.l) * (right ? back : front), r = from.r + (to.r - from.r) * (right ? front : back);
      show(t >= 600 ? to.l : l, t >= 600 ? to.r : r, t);
      if (t < 600) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [at, count, speed]);

  const pick = (i: number, focus?: boolean) => {
    const t = tabs[i];
    if (!t || t.disabled) return;
    if (focus) buttons.current[i]?.focus();
    if (t.id === on) return;
    if (value === undefined) setOwn(t.id);
    onChange?.(t.id);
  };
  const keys = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, Home: 1, End: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    let i = e.key === "Home" ? -1 : e.key === "End" ? count : at;
    for (let n = 0; n < count; n++) { i = (i + d + count) % count; if (!tabs[i]?.disabled) break; }
    pick(i, true);
  };

  return (
    <div
      className={`mld${className ? ` ${className}` : ""}`}
      data-dark={dark ? "" : undefined}
      style={{ "--mld-h": `${height}px`, maxWidth: width, ...(ink && { "--mld-ink": ink }), ...(paper && { "--mld-paper": paper }), ...style } as CSSProperties}
    >
      <style href="meld" precedence="default">{css}</style>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <filter id={goo} x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={height / 9.5} /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -11.5" />
        </filter>
      </svg>
      <div ref={layer} className="mld-g" style={{ filter: `url(#${goo})` }} aria-hidden><i /><i /><i /></div>
      <div className="mld-r" role="tablist" aria-label={label} onKeyDown={keys}>
        {tabs.map((t, i) => (
          <button key={t.id} ref={(e) => { buttons.current[i] = e; }} type="button" role="tab" aria-selected={i === at} aria-controls={panel?.(t.id)} tabIndex={i === at ? 0 : -1} disabled={t.disabled} onClick={() => pick(i)}>{t.label}</button>
        ))}
      </div>
      <div ref={words} className="mld-r mld-w" aria-hidden>{tabs.map((t) => <span key={t.id}>{t.label}</span>)}</div>
    </div>
  );
}
