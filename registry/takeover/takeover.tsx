"use client";

/*
  Takeover: a full-screen menu. One button opens a sheet that wipes down over the page, with giant links
  that rise into place one after another. Hovering a link dims the rest. Escape closes it, focus stays
  inside while it is open, and the page behind does not scroll. Self-contained: React only.
*/

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";

export type TakeoverItem = {
  label: string;
  href?: string;
  /** A short line shown at the right of the row. */
  note?: string;
  /** Called when the link is chosen, after the menu has closed. Use it for client-side routing. */
  onSelect?: () => void;
};

export type TakeoverProps = {
  items: TakeoverItem[];
  /** Text of the button when closed. */
  label?: string;
  /** Text of the button when open. */
  closeLabel?: string;
  /** Background of the sheet. */
  background?: string;
  /** Colour of the links. */
  color?: string;
  /** Colour of the number and arrow of the link you point at. */
  accent?: string;
  /** Where the button sits. "fixed" pins it to the corner of the screen; "inline" leaves it where you put it. */
  placement?: "fixed" | "inline";
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.76,0,.24,1)";

export function Takeover({ items, label = "Menu", closeLabel = "Close", background = "#161411", color = "#f4f1ea", accent = "#ff5b37", placement = "fixed", open: openProp, onOpenChange, fontFamily, className, style }: TakeoverProps) {
  const uid = useId();
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const [hot, setHot] = useState(-1);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const was = useRef(false);

  const set = useCallback(
    (v: boolean) => {
      if (openProp === undefined) setInner(v);
      onOpenChange?.(v);
    },
    [openProp, onOpenChange],
  );

  // The page behind does not scroll while the menu is open.
  useEffect(() => {
    if (!open) return;
    const el = document.documentElement;
    const prev = el.style.overflow;
    el.style.overflow = "hidden";
    return () => {
      el.style.overflow = prev;
    };
  }, [open]);

  // Focus moves into the menu on open, and back to the button on close.
  useEffect(() => {
    if (open) {
      was.current = true;
      const t = setTimeout(() => sheet.current?.querySelector<HTMLElement>("a,button")?.focus(), 80);
      return () => clearTimeout(t);
    }
    if (was.current) {
      was.current = false;
      button.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        set(false);
        return;
      }
      if (e.key !== "Tab") return;
      // Keep Tab inside the menu and its button.
      const list = [...(sheet.current?.querySelectorAll<HTMLElement>("a[href],button")) ?? [], ...(button.current ? [button.current] : [])];
      if (!list.length) return;
      const first = list[0]!;
      const last = list[list.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, set]);

  const fixed = placement === "fixed";
  return (
    <div className={className} style={{ fontFamily, ...style }}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={`${uid}-menu`}
        onClick={() => set(!open)}
        style={{
          position: fixed ? "fixed" : "relative",
          top: fixed ? 20 : undefined,
          right: fixed ? 24 : undefined,
          zIndex: 9100,
          font: "inherit",
          fontSize: 14,
          fontWeight: 700,
          letterSpacing: "0.04em",
          padding: "12px 22px",
          borderRadius: 999,
          border: `1.5px solid ${open ? color : "currentColor"}`,
          background: "transparent",
          color: open ? color : "inherit",
          cursor: "pointer",
          transition: "color .4s, border-color .4s",
        }}
      >
        {open ? closeLabel : label}
      </button>
      <div
        ref={sheet}
        id={`${uid}-menu`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-hidden={!open}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9000,
          background,
          color,
          display: "grid",
          alignContent: "center",
          padding: "88px clamp(20px, 5vw, 72px) 40px",
          clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)",
          visibility: open ? "visible" : "hidden",
          transition: `clip-path .75s ${EASE}, visibility 0s linear ${open ? "0s" : ".75s"}`,
        }}
      >
        <style>{`@media (max-width: 560px){.takeover-note{display:none!important}}`}</style>
        <nav aria-label={label}>
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }} onMouseLeave={() => setHot(-1)}>
            {items.map((it, i) => (
              <li key={it.label} style={{ overflow: "hidden", borderTop: `1px solid ${color}22` }}>
                <a
                  href={it.href ?? "#"}
                  tabIndex={open ? 0 : -1}
                  onMouseEnter={() => setHot(i)}
                  onFocus={() => setHot(i)}
                  onBlur={() => setHot(-1)}
                  onClick={(e) => {
                    if (it.onSelect) {
                      e.preventDefault();
                      set(false);
                      it.onSelect();
                    } else if (!it.href || it.href === "#") {
                      e.preventDefault();
                      set(false);
                    } else set(false);
                  }}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto minmax(0, 1fr) auto auto",
                    alignItems: "baseline",
                    gap: "clamp(12px, 3vw, 40px)",
                    padding: "clamp(6px, 1.4vh, 16px) 0",
                    color: "inherit",
                    textDecoration: "none",
                    opacity: hot === -1 || hot === i ? 1 : 0.3,
                    transform: open ? "translate3d(0,0,0)" : "translate3d(0,105%,0)",
                    transition: `transform .8s ${EASE} ${open ? 220 + i * 70 : 0}ms, opacity .3s`,
                  }}
                >
                  <span style={{ fontSize: 12, letterSpacing: "0.18em", color: hot === i ? accent : "inherit", opacity: hot === i ? 1 : 0.55, fontVariantNumeric: "tabular-nums", transition: "color .3s" }}>{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ fontSize: "clamp(2.6rem, 9vw, 8rem)", fontWeight: 900, lineHeight: 0.95, letterSpacing: "-0.055em", textTransform: "uppercase", paddingBottom: "0.04em" }}>{it.label}</span>
                  {it.note ? <span className="takeover-note" style={{ fontSize: 14, opacity: 0.55, textAlign: "right", maxWidth: "26vw", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.note}</span> : <span />}
                  <span aria-hidden style={{ fontSize: "clamp(1.6rem, 4vw, 3rem)", color: accent, transform: hot === i ? "translateX(0)" : "translateX(-14px)", opacity: hot === i ? 1 : 0, transition: `transform .35s ${EASE}, opacity .25s` }}>
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
