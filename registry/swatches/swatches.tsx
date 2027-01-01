"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer } from "react";

/*
  Swatches: the fan of colour strips from the paint shop, on one rivet. Run over it and the strip under your hand comes
  free of the others, press a shade and it is yours. Press the rivet and the deck folds shut. React only.
*/

export type Shade = { name: string; color: string };
export type Strip = { id: string; title: string; shades: Shade[] };

export type SwatchesProps = {
  strips: Strip[];
  /** The chosen colour. Leave it out and the deck remembers for itself. */
  value?: string;
  defaultValue?: string;
  onChange?: (shade: Shade, strip: Strip) => void;
  /** Spread out or folded shut. */
  defaultOpen?: boolean;
  /** How far it spreads, in degrees from end to end. */
  spread?: number;
  /** Width, in px. It gets smaller when there is less room. */
  size?: number;
  paper?: string;
  ink?: string;
  /** What it is, for screen readers. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.3) * Math.exp(-i * 0.3)).toFixed(4))).join()})`;
const CSS = `
.swt{container-type:inline-size;width:100%;max-width:var(--size);color:var(--ink);letter-spacing:-.012em;-webkit-user-select:none;user-select:none}
.swt-f{position:relative;height:70cqw;touch-action:pan-y}
.swt-s{position:absolute;left:50%;bottom:3cqw;width:15.600cqw;height:61cqw;margin-left:-7.800cqw;box-sizing:border-box;padding:.9cqw .9cqw 0;border-radius:2.200cqw;background:var(--paper);transform-origin:50% calc(100% - 5.200cqw);transform:rotate(var(--a));transition:transform .62s ${SPRING};box-shadow:0 0 0 .5px #0000001c,-.3cqw .2cqw 1.300cqw #0000002b;display:flex;flex-direction:column;gap:.55cqw}
.swt-s button{position:relative;flex:1;min-height:0;padding:0;border:0;border-radius:.5cqw;background:var(--c);color:var(--on);font:inherit;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent}
.swt-s button:first-of-type{border-radius:1.500cqw 1.500cqw .5cqw .5cqw}
.swt-s button span{position:absolute;left:1.100cqw;right:.6cqw;bottom:.9cqw;font-size:max(8px,1.720cqw);line-height:1.1;font-weight:560;text-align:left;opacity:.92}
.swt-s button i{position:absolute;right:1cqw;top:1cqw;width:3cqw;height:3cqw;border-radius:50%;background:var(--on);scale:0;transition:scale .4s ${SPRING}}
.swt-s button i svg{display:block;width:100%;height:100%;fill:none;stroke:var(--c);stroke-width:2.400;stroke-linecap:round;stroke-linejoin:round}
.swt-s button[aria-checked=true] i{scale:1}
.swt-s button:focus-visible{box-shadow:inset 0 0 0 .5cqw var(--on)}
.swt-s p{flex:none;height:12.500cqw;margin:0;padding:1cqw .6cqw 0;box-sizing:border-box;font-size:max(8px,1.800cqw);font-weight:620;line-height:1.1}
.swt-r{position:absolute;left:50%;bottom:5.700cqw;width:5cqw;height:5cqw;min-width:0;margin-left:-2.500cqw;padding:0;border:0;border-radius:50%;cursor:pointer;background:linear-gradient(#fdfdfd,#c4c6ca);box-shadow:0 0 0 .5px #00000040,0 .3cqw .7cqw #00000040,inset 0 0 0 .9cqw #e9eaec,inset 0 .25cqw .3cqw .9cqw #0000002e;outline-offset:3px;outline-color:#2f6bff;transition:scale .3s ${SPRING}}
.swt-r::after{content:"";position:absolute;inset:-12px}
.swt-r:active{scale:.9}
@media (prefers-reduced-motion:reduce){.swt *{transition-duration:.01s!important}}
`;

/** Black or white, whichever is easier to read on it. */
const on = (c: string) => {
  const h = c.replace("#", ""), [r, g, b] = [0, 2, 4].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? "#111113" : "#ffffff";
};

export function Swatches({ strips, value, defaultValue, onChange, defaultOpen = true, spread = 96, size = 620, paper = "#ffffff", ink = "#111113", label = "Colours", className, style }: SwatchesProps) {
  const [own, setOwn] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(defaultOpen);
  const now = value ?? own, n = strips.length, last = n - 1;
  const home = Math.max(0, strips.findIndex((s) => s.shades.some((x) => x.color === now)));
  const [at, setAt] = useState<number | null>(null);
  const fan = useRef<HTMLDivElement>(null), from = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const f = at ?? home, half = spread / 2;

  // The free strip stays where the hand is. Those on its left close up, those on its right leave it room.
  const place = (i: number) => {
    if (!open) return (i - last) * 0.55;
    const mid = last ? -half + (spread * f) / last : 0, room = Math.min(17, half - mid + 6);
    if (i === f) return mid;
    return i < f ? -half + ((mid + half - 3) * i) / f : mid + room + ((half + 6 - mid - room) * (i - f - 1)) / Math.max(1, last - f - 1);
  };
  const under = (e: RPointer) => {
    const r = fan.current!.getBoundingClientRect(), w = r.width, x = e.clientX - r.left - w / 2, y = r.bottom - w * 0.082 - e.clientY;
    if (Math.hypot(x, y) < w * 0.12) return null;
    const a = (Math.atan2(x, y) * 180) / Math.PI;
    return Math.abs(a) > half + 12 ? null : Math.max(0, Math.min(last, Math.round(((a + half) / spread) * last)));
  };
  const pick = (i: number, j: number) => {
    const s = strips[i]!, c = s.shades[j]!;
    setAt(i);
    if (value === undefined) setOwn(c.color);
    if (c.color !== now) onChange?.(c, s);
  };
  const key = (e: KeyboardEvent, i: number, j: number) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const i2 = (i + d[0]! + n) % n, m = strips[i2]!.shades.length, j2 = Math.min(m - 1, (j + d[1]! + m) % m);
    pick(i2, j2);
    fan.current?.querySelector<HTMLElement>(`[data-k="${i2}-${j2}"]`)?.focus({ preventScroll: true });
  };
  const chosen = strips.some((s) => s.shades.some((x) => x.color === now));

  return (
    <div className={className ? `swt ${className}` : "swt"} style={{ "--size": `${size}px`, "--paper": paper, "--ink": ink, ...style } as CSSProperties}>
      <style href="swatches" precedence="default">{CSS}</style>
      <div
        ref={fan} className="swt-f" role="radiogroup" aria-label={label}
        onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY, moved: false }; }}
        onPointerMove={(e) => {
          const d = from.current;
          if (e.pointerType !== "mouse" && !d) return;
          if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) d.moved = true;
          if (!open || (d && !d.moved)) return;
          const i = under(e);
          if (i !== null && i !== f) setAt(i);
        }}
        onPointerLeave={(e) => { from.current = null; if (e.pointerType === "mouse") setAt(null); }}
        onPointerCancel={() => { from.current = null; }}
        onClickCapture={(e) => {
          const moved = from.current?.moved;
          from.current = null;
          if (e.detail && moved) { e.stopPropagation(); return; }
          // A folded deck opens first, wherever it is pressed.
          if (!open) { e.stopPropagation(); setOpen(true); }
        }}
      >
        {strips.map((s, i) => (
          <div key={s.id} className="swt-s" role="presentation" style={{ "--a": `${place(i).toFixed(2)}deg` } as CSSProperties}>
            {s.shades.map((c, j) => (
              <button key={c.color + j} type="button" role="radio" aria-checked={c.color === now} aria-label={`${c.name}, ${s.title}`} data-k={`${i}-${j}`} tabIndex={(chosen ? c.color === now : i + j === 0) ? 0 : -1} style={{ "--c": c.color, "--on": on(c.color) } as CSSProperties} onClick={() => pick(i, j)} onKeyDown={(e) => key(e, i, j)}>
                <i aria-hidden><svg viewBox="0 0 16 16"><path d="M4.500 8.300 7 10.800l4.600-5.300" /></svg></i>
                <span aria-hidden>{c.name}</span>
              </button>
            ))}
            <p aria-hidden>{s.title}</p>
          </div>
        ))}
        <button type="button" className="swt-r" aria-label={open ? "Fold the deck" : "Open the deck"} aria-expanded={open} onClick={() => setOpen(!open)} />
      </div>
    </div>
  );
}
