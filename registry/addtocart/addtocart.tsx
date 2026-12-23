"use client";

/*
  AddToCart: a button that becomes its own quantity stepper. The plus never moves, so adding three of something is
  three clicks in the same place. Go back to zero and it is a button again. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type AddToCartProps = {
  label?: string;
  /** Set this to control the number from outside. */
  value?: number;
  defaultValue?: number;
  max?: number;
  onChange?: (value: number) => void;
  /** Name of the product, for screen readers. */
  product?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.atc{position:relative;display:inline-flex;height:52px;border-radius:26px;overflow:hidden;font-size:16px;font-weight:500;transition:width .5s cubic-bezier(.22,1.2,.32,1);-webkit-tap-highlight-color:transparent;user-select:none}
.atc button{position:absolute;top:0;height:52px;border:0;padding:0;background:none;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation}
.atc button:focus-visible{outline:2px solid currentColor;outline-offset:-6px;border-radius:26px}
.atc-label{position:absolute;left:24px;top:0;line-height:52px;white-space:nowrap;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .25s}
.atc[data-open=true] .atc-label{transform:translateY(-34px);opacity:0}
.atc-num{position:absolute;left:52px;right:52px;top:14px;height:24px;line-height:24px;display:flex;justify-content:center;font-variant-numeric:tabular-nums;overflow:hidden;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .25s}
.atc[data-open=false] .atc-num{transform:translateY(34px);opacity:0}
.atc-col{display:block;width:.64em;transition:transform .45s cubic-bezier(.2,1.1,.3,1),width .3s;overflow:visible}
.atc-col i{display:block;height:24px;text-align:center;font-style:normal}
.atc svg{display:block;margin:auto;transition:transform .35s cubic-bezier(.2,1.6,.4,1)}
.atc button:active svg{transform:scale(.78);transition-duration:.08s}
.atc-minus{transition:opacity .25s,transform .45s cubic-bezier(.2,.8,.2,1)}
.atc[data-open=false] .atc-minus{opacity:0;transform:translateX(24px)}
@keyframes atc-no{25%{transform:translateX(-4px)}60%{transform:translateX(3px)}}
.atc[data-no=true]{animation:atc-no .28s}
@media(prefers-reduced-motion:reduce){.atc,.atc *{transition:none!important;animation:none!important}}
`;

export function AddToCart({ label = "Add to cart", value, defaultValue = 0, max = 99, onChange, product, ink = "#111113", paper = "#ffffff", className, style }: AddToCartProps) {
  const [own, setOwn] = useState(defaultValue);
  const [no, setNo] = useState(false);
  const [wide, setWide] = useState(0);
  const text = useRef<HTMLSpanElement>(null);
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const n = value ?? own;
  const now = useRef(n);
  const root = useRef<HTMLDivElement>(null);
  const held = useRef(false); // a long press has already counted
  useEffect(() => {
    now.current = n;
  });
  useEffect(() => {
    const el = text.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWide(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [label]);
  useEffect(() => () => clearTimeout(hold.current), []);

  const add = (by: number) => {
    const next = Math.min(max, Math.max(0, now.current + by));
    if (next === now.current) {
      if (by > 0) setNo(true);
      return false;
    }
    now.current = next;
    // The minus is about to leave, so keyboard focus goes to the button that stays.
    if (!next && root.current?.contains(document.activeElement)) root.current.querySelector<HTMLElement>(".atc-plus")?.focus();
    setOwn(next);
    onChange?.(next);
    return next > 0;
  };
  // Holding a button keeps counting, faster and faster.
  const press = (by: number) => {
    let wait = 420;
    held.current = false;
    const again = () => {
      held.current = true;
      if (!add(by)) return;
      wait = Math.max(60, wait * 0.72);
      hold.current = setTimeout(again, wait);
    };
    clearTimeout(hold.current);
    hold.current = setTimeout(again, 480);
  };
  const stop = () => clearTimeout(hold.current);
  const open = n > 0;
  const digits = String(Math.max(n, open ? 1 : n)).split("");
  const icon = (d: string) => (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d={d} /></svg>
  );
  const keys = (by: number) => ({ onClick: () => (held.current ? (held.current = false) : add(by)), onPointerDown: () => press(by), onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop });

  return (
    <div ref={root} className={`atc ${className ?? ""}`} role="group" aria-label={product ? `${label}: ${product}` : label} data-open={open} data-no={no} onAnimationEnd={() => setNo(false)} style={{ width: open ? 148 : wide ? wide + 24 + 54 : "auto", background: ink, color: paper, ...style }}>
      <span ref={text} className="atc-label" aria-hidden style={wide ? undefined : { position: "static", padding: "0 54px 0 24px" }}>{label}</span>
      <button type="button" className="atc-minus" aria-label="Remove one" tabIndex={open ? 0 : -1} aria-hidden={!open} disabled={!open} {...keys(-1)} style={{ left: 0, width: 52 }}>
        {icon("M4 9h10")}
      </button>
      <span className="atc-num" aria-hidden>
        {digits.map((d, i) => (
          <span key={digits.length - i} className="atc-col" style={{ transform: `translateY(${-d * 24}px)` }}>
            {Array.from({ length: 10 }, (_, k) => <i key={k}>{k}</i>)}
          </span>
        ))}
      </span>
      {/* While nothing is in the cart, the whole button is the plus. */}
      <button type="button" className="atc-plus" aria-label={open ? "Add one more" : product ? `${label}: ${product}` : label} {...keys(1)} style={{ right: 0, width: open ? 52 : "100%" }}>
        <span style={{ position: "absolute", right: 0, top: 0, width: 52, height: 52, display: "grid" }}>{icon("M4 9h10M9 4v10")}</span>
      </button>
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{open ? `${n} in cart` : ""}</span>
      <style href="aceternal-addtocart" precedence="default">{CSS}</style>
    </div>
  );
}
