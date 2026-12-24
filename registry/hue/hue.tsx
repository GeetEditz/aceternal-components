"use client";

/*
  Hue: a colour picker that knows whether you can still read on it. A line through the field shows how far you can go
  before text gets lost, and one press brings a colour back to it. Self-contained: React only.
*/

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type HueProps = {
  defaultValue?: string;
  onChange?: (hex: string) => void;
  /** Colours to begin from. */
  swatches?: string[];
  /** The two text colours it is tested with. */
  light?: string;
  dark?: string;
  /** Contrast that is needed: 4.5 for text, 3 for large text. */
  need?: number;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

type Hsv = [number, number, number]; // 0 to 360, 0 to 1, 0 to 1
const CSS = `
.hue{width:100%;font-size:16px;line-height:1.35}
.hue button{border:0;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.hue button:focus-visible,.hue [role=slider]:focus-visible,.hue input:focus-visible{outline:2.5px solid var(--hue-ink);outline-offset:2px}
.hue-field{position:relative;height:250px;border-radius:22px;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}
.hue-field svg{position:absolute;inset:0;width:100%;height:100%;overflow:hidden;border-radius:22px;pointer-events:none}
.hue-dot{position:absolute;left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;box-sizing:border-box;border-radius:50% 50% 50% 50%;border:3px solid #fff;box-shadow:0 0 0 1px rgb(0 0 0/.22),0 3px 10px rgb(0 0 0/.25);pointer-events:none}
.hue-lens{position:absolute;left:0;top:0;width:64px;height:64px;margin:-96px 0 0 -32px;pointer-events:none;transform-origin:50% 96px;transition:scale .28s cubic-bezier(.25,1.5,.4,1),opacity .12s}
.hue-lens i{display:block;height:100%;box-sizing:border-box;border:4px solid #fff;border-radius:50% 50% 50% 8px;rotate:-45deg;box-shadow:-5px 5px 18px rgb(0 0 0/.24)}
.hue-bar{position:relative;height:44px;margin:10px 0;touch-action:none;cursor:pointer;border-radius:14px}
.hue-bar::before{content:"";position:absolute;inset:10px 0;border-radius:12px;background:linear-gradient(90deg,red,#ff0 16.67%,#0f0 33.33%,#0ff 50%,#00f 66.67%,#f0f 83.33%,red)}
.hue-knob{position:absolute;top:6px;width:32px;height:32px;margin-left:-16px;box-sizing:border-box;border-radius:16px;border:3px solid #fff;box-shadow:0 0 0 1px rgb(0 0 0/.22),0 3px 10px rgb(0 0 0/.25);pointer-events:none}
.hue-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.hue-hex{width:112px;height:44px;box-sizing:border-box;border:0;border-radius:13px;padding:0 13px;font:inherit;font-weight:550;font-variant-numeric:tabular-nums;color:inherit;text-transform:uppercase}
.hue-sw{width:34px;height:34px;border-radius:12px;padding:0;position:relative;transition:transform .2s}
.hue-sw::after{content:"";position:absolute;inset:-5px}
.hue-sw:active{transform:scale(.86)}
.hue-say{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 14px;margin-top:12px;padding:18px 20px;border-radius:20px;min-height:104px;box-sizing:border-box}
.hue-two{display:flex;padding:3px;border-radius:13px}
.hue-two button{height:38px;padding:0 13px;border-radius:10px;background:none;color:inherit;position:relative}
.hue-two button::after{content:"";position:absolute;inset:-3px 0}
@media(prefers-reduced-motion:reduce){.hue *{transition:none!important}}
`;

const rgb = ([h, s, v]: Hsv) => [5, 3, 1].map((n) => {
  const k = (n + h / 60) % 6;
  return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
}) as [number, number, number];
const toHex = (c: Hsv) => `#${rgb(c).map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("")}`;
const read = (t: string): [number, number, number] | null => {
  let m = t.trim().replace(/^#/, "");
  if (/^[\da-f]{3}$/i.test(m)) m = [...m].map((x) => x + x).join("");
  return /^[\da-f]{6}$/i.test(m) ? ([0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16) / 255) as [number, number, number]) : null;
};
const toHsv = ([r, g, b]: [number, number, number], hue = 0): Hsv => {
  const v = Math.max(r, g, b);
  const d = v - Math.min(r, g, b);
  const h = !d ? hue : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [d ? h * 60 : hue, v ? d / v : 0, v];
};
const lum = (c: [number, number, number]) => c.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((n, x, i) => n + x * [0.2126, 0.7152, 0.0722][i]!, 0);
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

export function Hue({ defaultValue = "#1d3bff", onChange, swatches = [], light = "#ffffff", dark = "#111113", need = 4.5, label = "Colour", ink = "#111113", paper = "#ffffff", className, style }: HueProps) {
  const [color, setColor] = useState<Hsv>(() => toHsv(read(defaultValue) ?? [0, 0, 0]));
  const [typed, setTyped] = useState<string | null>(null);
  const [onLight, setOnLight] = useState(() => ratio(lum(read(defaultValue) ?? [0, 0, 0]), lum(read(light) ?? [1, 1, 1])) >= need);
  const [held, setHeld] = useState(false);
  const now = useRef(color);
  const raf = useRef(0);
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const [h, s, v] = color;
  const hex = toHex(color);
  const text = lum(read(onLight ? light : dark) ?? [0, 0, 0]);
  const got = ratio(lum(rgb(color)), text);
  const fine = got >= need;

  /* For every saturation: the brightness at which the text is exactly readable. */
  const edge = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i <= 32; i++) {
      const sat = i / 32;
      let [a, b] = [0, 1];
      for (let k = 0; k < 14; k++) {
        const m = (a + b) / 2;
        const l = lum(rgb([h, sat, m]));
        // White text needs it darker than this, dark text lighter.
        const low = onLight ? ratio(l, text) >= need && l < text : !(ratio(l, text) >= need && l > text);
        if (low) a = m;
        else b = m;
      }
      out.push([sat, (a + b) / 2]);
    }
    return out;
  }, [h, onLight, text, need]);
  const path = edge.map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(2)} ${((1 - y) * 100).toFixed(2)}`).join("");

  const set = (c: Hsv) => {
    now.current = c;
    setColor(c);
    onChange?.(toHex(c));
  };
  const stop = () => cancelAnimationFrame(raf.current);
  const glide = (to: Hsv) => {
    stop();
    setTyped(null);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return set(to);
    const from = now.current;
    const turn = ((to[0] - from[0] + 540) % 360) - 180; // the short way round
    const t0 = performance.now();
    const run = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 460));
      const k = 1 - (1 - p) ** 4;
      if (p === 1) return set(to);
      now.current = [(from[0] + turn * k + 360) % 360, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
      setColor(now.current);
      raf.current = requestAnimationFrame(run);
    };
    raf.current = requestAnimationFrame(run);
  };
  /* The nearest place on the other side of the line. */
  const mend = () => {
    let best: Hsv = color;
    let far = Infinity;
    for (const [x, y] of edge) {
      const c: Hsv = [h, x, Math.max(0, Math.min(1, y + (onLight ? -0.012 : 0.012)))];
      const d = Math.hypot((x - s) * 1.6, y - v);
      if (d < far && ratio(lum(read(toHex(c))!), text) >= need) [best, far] = [c, d];
    }
    glide(best);
  };
  const at = (e: React.PointerEvent, wide = false) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    setTyped(null);
    set(wide ? [Math.min(359.9, x * 360), now.current[1], now.current[2]] : [now.current[0], x, 1 - y]);
  };
  const press = (e: React.PointerEvent, wide = false) => {
    if (e.button) return;
    stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!wide) setHeld(true);
    at(e, wide);
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const keys = (e: React.KeyboardEvent, wide: boolean) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    stop();
    const k = e.shiftKey ? 10 : 1;
    const c = now.current;
    const lim = (n: number) => Math.max(0, Math.min(1, n));
    set(wide ? [(c[0] + (d[0]! + d[1]!) * k * 2 + 360) % 360, c[1], c[2]] : [c[0], lim(c[1] + (d[0]! * k) / 100), lim(c[2] + (d[1]! * k) / 100)]);
  };
  return (
    <div className={`hue ${className ?? ""}`} role="group" aria-label={label} style={{ color: ink, "--hue-ink": ink, ...style } as CSSProperties}>
      <div
        ref={field}
        className="hue-field"
        role="slider"
        tabIndex={0}
        aria-label="Strength and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(s * 100)}
        aria-valuetext={`Strength ${Math.round(s * 100)}, brightness ${Math.round(v * 100)}`}
        onPointerDown={(e) => press(e)}
        onPointerMove={(e) => held && at(e)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onKeyDown={(e) => keys(e, false)}
        style={{ background: `linear-gradient(0deg,#000,transparent),linear-gradient(90deg,#fff,hsl(${h} 100% 50%))` }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d={path} fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="4" vectorEffect="non-scaling-stroke" />
          <path d={path} fill="none" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="hue-dot" style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%`, background: hex }} />
        <span className="hue-lens" aria-hidden style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%`, scale: held ? 1 : 0.2, opacity: held ? 1 : 0 }}><i style={{ background: hex }} /></span>
      </div>
      <div
        className="hue-bar"
        role="slider"
        tabIndex={0}
        aria-label="Hue"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(h)}
        onPointerDown={(e) => press(e, true)}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && at(e, true)}
        onKeyDown={(e) => keys(e, true)}
      >
        <span className="hue-knob" style={{ left: `clamp(16px, ${(h / 360) * 100}%, calc(100% - 16px))`, background: `hsl(${h} 100% 50%)` }} />
      </div>
      <div className="hue-row">
        <input
          className="hue-hex"
          aria-label="Code"
          spellCheck={false}
          maxLength={7}
          value={typed ?? hex}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const c = read(e.target.value);
            if (c && e.target.value.replace("#", "").length === 6) glide(toHsv(c, h));
            setTyped(e.target.value);
          }}
          onBlur={() => {
            const c = typed === null ? null : read(typed);
            if (c) glide(toHsv(c, h));
            setTyped(null);
          }}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          style={{ background: soft(7) }}
        />
        {swatches.map((c) => <button key={c} type="button" className="hue-sw" aria-label={c} onClick={() => glide(toHsv(read(c) ?? [0, 0, 0], h))} style={{ background: c, boxShadow: `inset 0 0 0 1px ${soft(16)}` }} />)}
      </div>
      <div className="hue-say" style={{ background: hex, color: onLight ? light : dark }}>
        <strong style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.03em" }}>{fine ? "Easy to read" : "Hard to read"}</strong>
        <div className="hue-two" role="group" aria-label="Text colour" style={{ background: "rgb(127 127 127 / .28)" }}>
          {[true, false].map((is) => <button key={String(is)} type="button" aria-pressed={onLight === is} onClick={() => setOnLight(is)} style={onLight === is ? { background: is ? light : dark, color: is ? dark : light } : undefined}>{is ? "Light" : "Dark"}</button>)}
        </div>
        <span role="status" style={{ fontVariantNumeric: "tabular-nums" }}>{got.toFixed(1)} to 1, needs {need}</span>
        {fine ? null : <button type="button" onClick={mend} style={{ height: 44, padding: "0 14px", borderRadius: 13, background: onLight ? light : dark, color: onLight ? dark : light, fontWeight: 550 }}>Fix it</button>}
      </div>
      <style href="aceternal-hue" precedence="default">{CSS}</style>
    </div>
  );
}
