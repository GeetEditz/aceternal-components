"use client";

import { useId, useRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";

/*
  Alloy: a button of brushed metal with a glass light in it. The words are pressed into the metal, and the light throws
  its colour on the floor. Press it and it sinks, and the arrow leaves through the top. React only.
*/

export type AlloyProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
  children: ReactNode;
  /** Drawn in the light, 24 by 24, in lines. An arrow up if left out. */
  icon?: ReactNode;
  /** Colour of the light. */
  color?: string;
  /** Height, in px. All the rest follows from it. */
  size?: number;
  /** Dark metal instead of light. */
  dark?: boolean;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.3) * Math.exp(-i * 0.3)).toFixed(4))).join()})`;
const CSS = `
.aly{--h:calc(var(--s)*1px);--m0:#f7f9fc;--m1:#e3e5e3;--m2:#dadada;--r0:#edf2f6;--r1:#b3b3b3;--line:#cfdae5;--ink:#9a9187;
position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:calc(var(--h)*.182);height:var(--h);padding:0 calc(var(--h)*.43) 0 calc(var(--h)*.123);border:0;border-radius:calc(var(--h)/2);background:none;font:inherit;font-size:calc(var(--h)*.378);font-weight:520;letter-spacing:-.022em;white-space:nowrap;cursor:pointer;outline:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;transition:scale .4s ${SPRING}}
.aly[data-dark]{--m0:#4b4e54;--m1:#35373b;--m2:#2b2c30;--r0:#6a6e75;--r1:#17181a;--line:#0c0d0f;--ink:#a6a9ae}
.aly::before{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(var(--m0),var(--m1) 34%,var(--m2) 50%,var(--m1) 66%,var(--m0)) padding-box,linear-gradient(var(--r0),var(--r1) 50%,var(--r0)) border-box;border:calc(var(--h)*.0285) solid #0000;box-shadow:0 0 0 max(.75px,calc(var(--h)*.0058)) var(--line),0 calc(var(--h)*.035) calc(var(--h)*.06) #0000000f;transition:box-shadow .3s}
.aly-g{position:absolute;z-index:-1;left:calc(var(--h)*-.28);top:calc(var(--h)*-.02);width:calc(var(--h)*1.560);height:calc(var(--h)*1.560);border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--c) 34%,#0000),color-mix(in srgb,var(--c) 13%,#0000) 52%,#0000);opacity:.62;transition:opacity .35s,transform .6s ${SPRING};pointer-events:none}
.aly-l{position:relative;flex:none;width:calc(var(--h)*.756);height:calc(var(--h)*.756);border-radius:50%;background:linear-gradient(color-mix(in srgb,var(--c) 78%,#fff),var(--c) 16%,color-mix(in srgb,var(--c) 54%,#000) 50%,var(--c) 92%)}
.aly-l::before{content:"";position:absolute;inset:calc(var(--h)*.029);border-radius:50%;background:linear-gradient(color-mix(in srgb,var(--c) 14%,#fff),var(--c) 50%,color-mix(in srgb,var(--c) 42%,#d6fff0))}
.aly-l::after{content:"";position:absolute;inset:calc(var(--h)*.058);border-radius:50%;background:var(--c);transition:background-color .25s}
.aly-i{position:absolute;z-index:1;inset:calc(var(--h)*.058);border-radius:50%;overflow:hidden}
.aly-i svg{position:absolute;left:50%;top:50%;width:calc(var(--h)*.34);height:calc(var(--h)*.34);margin:calc(var(--h)*-.17);fill:none;stroke:#fff;stroke-width:1.850;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 calc(var(--h)*-.006) calc(var(--h)*.004) #00000040);transition:transform .5s ${SPRING}}
.aly-i svg+svg{transform:translateY(calc(var(--h)*.7))}
.aly-t{position:relative;color:var(--ink);line-height:1}
.aly:focus-visible::before{box-shadow:0 0 0 max(.75px,calc(var(--h)*.0058)) var(--line),0 0 0 4px #fff,0 0 0 6.500px #2f6bff}
@media (hover:hover){.aly:hover .aly-g{opacity:1;transform:scale(1.1)}.aly:hover .aly-l::after{background:color-mix(in srgb,var(--c) 92%,#fff)}}
.aly:is(:active,[data-press]){scale:.972}
.aly:is(:active,[data-press]) .aly-g{opacity:.9;transform:scale(.84);transition-duration:.12s}
.aly:is(:active,[data-press]) .aly-i svg{transform:translateY(calc(var(--h)*-.7))}
.aly:is(:active,[data-press]) .aly-i svg+svg{transform:none}
.aly:disabled{cursor:default;--c:#a9adb3!important}
.aly:disabled .aly-g{opacity:0}
@media (prefers-reduced-motion:reduce){.aly,.aly *{transition:none!important}.aly:is(:active,[data-press]) .aly-i svg{transform:none}.aly:is(:active,[data-press]) .aly-i svg+svg{transform:translateY(calc(var(--h)*.7))}}
`;
const UP = <path d="M12 21V3.200M5 10.200l7-7 7 7" />;

export function Alloy({ children, icon = UP, color = "#22c67a", size = 72, dark = false, className, style, type = "button", onKeyDown, ...rest }: AlloyProps) {
  const id = `aly${useId().replace(/\W/g, "")}`, k = size / 72, timer = useRef(0);
  return (
    <button type={type} className={className ? `aly ${className}` : "aly"} data-dark={dark ? "" : undefined} style={{ "--s": size, "--c": color, ...style } as CSSProperties} {...rest} onKeyDown={(e) => {
      onKeyDown?.(e);
      // A key sinks it as well.
      const el = e.currentTarget;
      if ((e.key !== "Enter" && e.key !== " ") || rest.disabled) return;
      el.dataset.press = ""; clearTimeout(timer.current); timer.current = window.setTimeout(() => delete el.dataset.press, 240);
    }}>
      <style href="alloy" precedence="default">{CSS}</style>
      <span className="aly-g" aria-hidden />
      <span className="aly-l" aria-hidden><span className="aly-i"><svg viewBox="0 0 24 24">{icon}</svg><svg viewBox="0 0 24 24">{icon}</svg></span></span>
      <span className="aly-t" style={{ filter: `url(#${id})` }}>{children}</span>
      {/* Pressed in: dark along the upper edge inside, and light caught by the lower edge. */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <filter id={id} x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dy={0.95 * k} result="o" /><feGaussianBlur in="o" stdDeviation={0.5 * k} result="b" />
          <feComposite in="SourceAlpha" in2="b" operator="out" result="e" /><feFlood floodColor={dark ? "#000" : "#3f3b30"} floodOpacity={dark ? 0.85 : 0.72} /><feComposite in2="e" operator="in" result="in" />
          <feOffset in="SourceAlpha" dy={0.75 * k} result="l" /><feFlood floodColor="#fff" floodOpacity={dark ? 0.16 : 1} /><feComposite in2="l" operator="in" result="lit" />
          <feMerge><feMergeNode in="lit" /><feMergeNode in="SourceGraphic" /><feMergeNode in="in" /></feMerge>
        </filter>
      </svg>
    </button>
  );
}
