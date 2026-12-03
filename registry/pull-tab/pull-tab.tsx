"use client";

/*
  PullTab: a card with a grosgrain ribbon tab at its foot. Pull the tab down and a panel slides out from
  inside the card, following your hand with a little resistance; let go past halfway and it opens the rest
  of the way, otherwise it tucks back in. Pull up to close. Click or press Enter to toggle.
  A disclosure button for assistive tech. Self-contained: React only.
*/

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type PullTabProps = {
  /** The card's face. */
  children: ReactNode;
  /** What slides out. */
  panel: ReactNode;
  /** Accessible name for the tab, e.g. "Specifications". */
  label: string;
  /** Word printed on the ribbon. */
  tabText?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  ribbon?: string;
  ribbonText?: string;
  cardStyle?: CSSProperties;
  panelStyle?: CSSProperties;
  width?: number | string;
};

export function PullTab({
  children,
  panel,
  label,
  tabText = "Pull",
  defaultOpen = false,
  onOpenChange,
  ribbon = "#111",
  ribbonText = "#fff",
  cardStyle,
  panelStyle,
  width = 380,
}: PullTabProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const s = useRef({ h: 0, v: 0, target: 0, raf: 0, last: 0, drag: null as null | { y: 0 | number; x: number; h: number; moved: boolean; lastY: number; vy: number } });

  const full = () => inner.current?.scrollHeight ?? 0;

  const paint = useCallback((sway = 0) => {
    const st = s.current;
    if (wrap.current) wrap.current.style.height = `${Math.max(0, st.h)}px`;
    if (tab.current) tab.current.style.transform = `rotate(${sway}deg) scaleY(${1 + Math.max(0, st.h - full()) / 400})`;
  }, []);

  const settle = useCallback(() => {
    const st = s.current;
    cancelAnimationFrame(st.raf);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    st.last = performance.now();
    const run = (now: number) => {
      const dt = Math.min(0.032, (now - st.last) / 1000);
      st.last = now;
      if (reduced) {
        st.h = st.target;
        st.v = 0;
      } else {
        st.v += (260 * (st.target - st.h) - 24 * st.v) * dt;
        st.h += st.v * dt;
      }
      paint();
      if (Math.abs(st.target - st.h) > 0.3 || Math.abs(st.v) > 0.5) st.raf = requestAnimationFrame(run);
      else {
        st.h = st.target;
        paint();
      }
    };
    st.raf = requestAnimationFrame(run);
  }, [paint]);

  const setOpenTo = useCallback(
    (o: boolean) => {
      setOpen(o);
      onOpenChange?.(o);
      s.current.target = o ? full() : 0;
      settle();
    },
    [onOpenChange, settle],
  );

  // Initial size, and keep an open panel fitted to its content.
  useEffect(() => {
    s.current.h = s.current.target = open ? full() : 0;
    paint();
    const ro = new ResizeObserver(() => {
      if (!s.current.drag && open) {
        s.current.target = full();
        settle();
      }
    });
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => () => cancelAnimationFrame(s.current.raf), []);

  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(s.current.raf);
    s.current.drag = { y: e.clientY, x: e.clientX, h: s.current.h, moved: false, lastY: e.clientY, vy: 0 };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = s.current.drag;
    if (!d) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 4) d.moved = true;
    d.vy = e.clientY - d.lastY;
    d.lastY = e.clientY;
    const f = full();
    let h = d.h + dy;
    if (h > f) h = f + (h - f) * 0.22; // resistance past fully open
    if (h < 0) h = h * 0.2;
    s.current.h = h;
    paint(Math.max(-14, Math.min(14, (e.clientX - d.x) * 0.25)));
  };
  const onUp = () => {
    const d = s.current.drag;
    s.current.drag = null;
    if (!d) return;
    if (!d.moved) return setOpenTo(!open);
    const f = full();
    const fling = d.vy > 6 ? true : d.vy < -6 ? false : s.current.h > f / 2;
    s.current.v = d.vy * 30;
    setOpenTo(fling);
  };

  return (
    <div style={{ width, display: "grid", justifyItems: "center" }}>
      <div style={{ position: "relative", zIndex: 1, width: "100%", borderRadius: 18, background: "#fff", color: "#111", boxShadow: "0 1px 0 rgba(0,0,0,.04), 0 18px 40px -22px rgba(0,0,0,.45)", ...cardStyle }}>
        {children}
      </div>
      <div ref={wrap} id={id} role="region" aria-label={label} hidden={false} style={{ width: "94%", overflow: "hidden", marginTop: -14 }}>
        <div
          ref={inner}
          inert={!open}
          style={{
            padding: "28px 22px 20px",
            borderRadius: "0 0 16px 16px",
            background: "#f3f2ef",
            color: "#111",
            boxShadow: "inset 0 10px 14px -12px rgba(0,0,0,.35)",
            ...panelStyle,
          }}
        >
          {panel}
        </div>
      </div>
      <button
        ref={tab}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${open ? "Hide" : "Show"} ${label}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpenTo(!open);
          }
        }}
        style={{
          position: "relative",
          width: 34,
          height: 62,
          marginTop: -2,
          padding: "10px 0 0",
          border: 0,
          cursor: "grab",
          touchAction: "none",
          transformOrigin: "50% 0",
          background: `repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 1px, transparent 1px 3px), ${ribbon}`,
          color: ribbonText,
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)",
          display: "flex",
          justifyContent: "center",
          font: "700 9px/1 ui-monospace, monospace",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          writingMode: "vertical-rl",
          boxShadow: `inset 3px 0 0 -2px rgba(255,255,255,.25), inset -3px 0 0 -2px rgba(255,255,255,.25)`,
        }}
      >
        <span aria-hidden style={{ borderLeft: "1px dashed rgba(255,255,255,.35)", borderRight: "1px dashed rgba(255,255,255,.35)", padding: "0 4px" }}>
          {open ? "Close" : tabText}
        </span>
      </button>
    </div>
  );
}
