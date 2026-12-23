"use client";

/*
  Colorway: choose the colour of a product and the colour runs out of the button. It floods the whole picture, and the
  product changes exactly where the edge passes over it. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type ColorwayOption = { id: string; name: string; /** Colour of the button. */ swatch: string; /** Background of the picture. */ background: string; /** Text on that background. */ ink?: string; note?: string };

export type ColorwayProps = {
  options: ColorwayOption[];
  /** Draws the product in one colour. Must have the same outline every time. */
  children: (option: ColorwayOption) => ReactNode;
  defaultValue?: string;
  onChange?: (id: string) => void;
  label?: string;
  /** Length of the flood in seconds. */
  duration?: number;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.clw{position:relative;overflow:hidden;width:100%;height:560px;border-radius:28px}
.clw-layer{position:absolute;inset:0}
.clw-product{position:absolute;inset:0 0 96px;display:grid;place-items:center}
.clw-name{position:absolute;left:28px;top:24px}
.clw-pick{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);display:flex;gap:4px;padding:6px;border-radius:34px;background:#fff;box-shadow:0 12px 30px -14px rgb(0 0 0/.4)}
.clw-pick button{position:relative;width:48px;height:48px;border:0;padding:0;border-radius:24px;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.clw-dot{position:absolute;inset:7px;border-radius:20px;box-shadow:inset 0 0 0 1px rgb(0 0 0/.14);transition:inset .4s cubic-bezier(.25,1.6,.4,1)}
.clw-pick button::after{content:"";position:absolute;inset:2px;border-radius:24px;border:2px solid #111113;opacity:0;scale:.7;transition:opacity .2s,scale .4s cubic-bezier(.25,1.6,.4,1)}
.clw-pick button[aria-checked=true]::after{opacity:1;scale:1}
.clw-pick button:active .clw-dot{inset:12px}
.clw-pick button:focus-visible{outline:2px solid #111113;outline-offset:3px}
@media(prefers-reduced-motion:reduce){.clw *,.clw *::after{transition:none!important}}
`;

export function Colorway({ options, children, defaultValue, onChange, label = "Colour", duration = 0.9, className, style }: ColorwayProps) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef(0);
  const ran = useRef(0);
  const [chosen, setChosen] = useState(defaultValue ?? options[0]!.id);
  // Every flood is a layer on top of the last one, so quick choices simply run after each other.
  const [layers, setLayers] = useState([{ key: 0, id: chosen, x: 0, y: 0 }]);
  useEffect(() => {
    const top = layers[layers.length - 1]!;
    const el = root.current?.querySelector<HTMLElement>(`[data-layer="${top.key}"]`);
    if (!el || top.key <= ran.current || !root.current) return;
    ran.current = top.key;
    const { clientWidth: w, clientHeight: h } = root.current;
    const far = Math.hypot(Math.max(top.x, w - top.x), Math.max(top.y, h - top.y));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = `at ${top.x}px ${top.y}px`;
    const run = el.animate([{ clipPath: `circle(18px ${at})` }, { clipPath: `circle(${far + 4}px ${at})` }], { duration: calm ? 0 : duration * 1000, easing: "cubic-bezier(.45,.05,.2,1)", fill: "both" });
    if (!calm) el.querySelector(".clw-product")?.animate([{ transform: "scale(.94) rotate(-1.5deg)" }, { transform: "none" }], { duration: duration * 1150, easing: "cubic-bezier(.2,1.3,.35,1)" });
    run.onfinish = () => {
      run.cancel();
      setLayers((l) => l.filter((x) => x.key >= top.key));
    };
  }, [layers, duration]);

  const choose = (o: ColorwayOption, el: HTMLElement) => {
    if (o.id === chosen || !root.current) return;
    const [a, b] = [el.getBoundingClientRect(), root.current.getBoundingClientRect()];
    setChosen(o.id);
    setLayers((l) => [...l, { key: ++count.current, id: o.id, x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top }]);
    onChange?.(o.id);
  };
  return (
    <div ref={root} className={`clw ${className ?? ""}`} style={style}>
      {layers.map((l, i) => {
        const o = options.find((x) => x.id === l.id)!;
        return (
          <div key={l.key} data-layer={l.key} className="clw-layer" aria-hidden={i < layers.length - 1} style={{ background: o.background, color: o.ink ?? "#111113" }}>
            <div className="clw-product">{children(o)}</div>
            <div className="clw-name">
              <strong style={{ display: "block", fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em" }}>{o.name}</strong>
              {o.note ? <span style={{ fontSize: 16 }}>{o.note}</span> : null}
            </div>
          </div>
        );
      })}
      <div
        className="clw-pick"
        role="radiogroup"
        aria-label={label}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          const i = (options.findIndex((o) => o.id === chosen) + by + options.length) % options.length;
          const el = e.currentTarget.children[i] as HTMLElement;
          el.focus();
          choose(options[i]!, el);
        }}
      >
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.id === chosen} aria-label={o.name} tabIndex={o.id === chosen ? 0 : -1} onClick={(e) => choose(o, e.currentTarget)}>
            <span className="clw-dot" style={{ background: o.swatch }} />
          </button>
        ))}
      </div>
      <style href="aceternal-colorway" precedence="default">{CSS}</style>
    </div>
  );
}
