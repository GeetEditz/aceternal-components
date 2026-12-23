"use client";

/*
  Wallet: choose a payment card from a real stack. The stack fans open, the card you take rises out of it, and the
  others close up behind it. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type WalletCard = { id: string; name: string; /** The last four digits. */ digits: string; expires?: string; background: string; color?: string; mark?: ReactNode };

export type WalletProps = {
  cards: WalletCard[];
  defaultValue?: string;
  onChange?: (id: string) => void;
  label?: string;
  /** Shown under the closed stack. */
  hint?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.wlt{position:relative;width:100%;max-width:360px;perspective:1400px;transition:height .6s cubic-bezier(.25,1.1,.3,1)}
.wlt-card{position:absolute;left:0;top:0;width:100%;aspect-ratio:1.586;border:0;padding:20px 22px;box-sizing:border-box;border-radius:20px;font:inherit;text-align:left;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 1px 0 rgb(255 255 255/.22) inset,0 -10px 26px -14px rgb(0 0 0/.42);transition:transform .62s cubic-bezier(.25,1.14,.3,1),box-shadow .3s;-webkit-tap-highlight-color:transparent;will-change:transform}
.wlt-card:focus-visible{outline:2px solid #111113;outline-offset:3px}
.wlt-shine{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(260px circle at var(--x,50%) var(--y,0%),rgb(255 255 255/.26),transparent 70%)}
.wlt-card:hover .wlt-shine{opacity:1}
.wlt-hint{position:absolute;left:0;right:0;bottom:0;text-align:center;font-size:15px;color:#5f5f68;transition:opacity .25s}
@media(prefers-reduced-motion:reduce){.wlt,.wlt *{transition:none!important}}
`;

export function Wallet({ cards, defaultValue, onChange, label = "Pay with", hint = "Tap to change card", className, style }: WalletProps) {
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = defaultValue ?? cards[0]?.id;
  // The first in this list lies in front.
  const [order, setOrder] = useState(() => [...cards].sort((a, b) => +(b.id === start) - +(a.id === start)).map((c) => c.id));
  const [open, setOpen] = useState(false);
  const [lift, setLift] = useState<string | null>(null);
  const [h, setH] = useState(227);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.clientWidth / 1.586));
    ro.observe(el);
    const away = (e: PointerEvent) => !el.contains(e.target as Node) && setOpen(false);
    addEventListener("pointerdown", away);
    return () => {
      ro.disconnect();
      removeEventListener("pointerdown", away);
      clearTimeout(timer.current);
    };
  }, []);
  const n = cards.length;
  const step = 62;
  const pick = (id: string) => {
    if (!open) return setOpen(true);
    if (lift) return;
    // First it comes out of the stack, then the stack closes behind it.
    setLift(id);
    timer.current = setTimeout(
      () => {
        setOrder((o) => [id, ...o.filter((x) => x !== id)]);
        setOpen(false);
        setLift(null);
        if (id !== order[0]) onChange?.(id);
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260,
    );
  };
  const back = Math.min(n - 1, 2) * 13;
  return (
    <div
      ref={root}
      className={`wlt ${className ?? ""}`}
      role="radiogroup"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
        const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        setOpen(true);
        // On the screen the stack is the other way round: the front card is at the bottom.
        const all = [...order].reverse();
        const now = all.indexOf((document.activeElement as HTMLElement).dataset.card ?? "");
        root.current?.querySelector<HTMLElement>(`[data-card="${all[(now + by + n) % n]}"]`)?.focus();
      }}
      style={{ height: (open ? h + step * (n - 1) : h + back) + 44, ...style }}
    >
      {cards.map((c) => {
        const i = order.indexOf(c.id);
        const up = lift === c.id;
        // Closed: the others look out above the front card. Open: every name can be read.
        const y = open ? (n - 1 - i) * step : back - Math.min(i, 2) * 13;
        const s = open ? 1 : 1 - Math.min(i, 3) * 0.045;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            data-card={c.id}
            aria-checked={i === 0}
            aria-label={`${c.name}, ending in ${c.digits}`}
            tabIndex={i === 0 || open ? 0 : -1}
            className="wlt-card"
            onClick={() => pick(c.id)}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
              e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
            }}
            style={{ background: c.background, color: c.color ?? "#fff", zIndex: n - i, transformOrigin: "50% 0", transform: up ? `translateY(${y - 74}px) rotateX(-7deg) scale(1.03)` : `translateY(${y}px) rotateX(${open && i ? -5 : 0}deg) scale(${s})`, transitionDelay: open && !up ? `${i * 26}ms` : "0ms" }}
          >
            <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 17, fontWeight: 600, letterSpacing: "-0.01em" }}>
              {c.name}
              {c.mark}
            </span>
            <span style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontVariantNumeric: "tabular-nums" }}>
              <span style={{ letterSpacing: ".06em" }}>•••• {c.digits}</span>
              <span>{c.expires}</span>
            </span>
            <span className="wlt-shine" />
          </button>
        );
      })}
      <span className="wlt-hint" aria-hidden style={{ opacity: open ? 0 : 1 }}>{hint}</span>
      <style href="aceternal-wallet" precedence="default">{CSS}</style>
    </div>
  );
}
