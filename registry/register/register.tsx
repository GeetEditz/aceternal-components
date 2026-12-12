"use client";

/*
  Register: a few lines of very large type run past each other like tickers, and as you scroll they slow,
  slide into register and lock as one justified block. Self-contained: React only.
*/

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type RegisterProps = {
  /** Two to five short lines. Each is sized to the same width. */
  lines: string[];
  /** Shown under the block once it has locked. */
  children?: ReactNode;
  /** How much scrolling it takes, in screen heights. */
  length?: number;
  /** Fraction of the screen width the locked block fills. */
  width?: number;
  /** Colour of the copies that run past. */
  ghost?: string;
  /** px: keep clear of a fixed header. */
  top?: number;
  fontFamily?: string;
  fontWeight?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function Register({ lines, children, length = 2.4, width = 0.9, ghost = "currentColor", top = 0, fontFamily = "inherit", fontWeight = 900, className, style }: RegisterProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLSpanElement | null)[]>([]);
  const after = useRef<HTMLDivElement>(null);
  const key = lines.join("\n");

  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) el.style.height = "auto";
    let raf = 0;
    let units: number[] = [];

    const fit = () => {
      const list = rows.current.slice(0, lines.length) as HTMLSpanElement[];
      const mains = list.map((r) => r.children[1] as HTMLSpanElement);
      const target = st.clientWidth * width;
      list.forEach((r) => (r.style.fontSize = "100px"));
      const sizes = mains.map((m) => (100 * target) / Math.max(1, m.offsetWidth));
      // If the block would be taller than the screen, narrow all of it together.
      const tall = sizes.reduce((sum, v) => sum + v * 0.9, 0);
      const k = Math.min(1, (st.clientHeight * 0.7) / tall);
      list.forEach((r, i) => (r.style.fontSize = `${sizes[i]! * k}px`));
      units = list.map((r, i) => mains[i]!.offsetWidth + sizes[i]! * k * 0.22);
      list.forEach((r, i) => {
        (r.children[0] as HTMLElement).style.transform = `translateX(${-units[i]!}px)`;
        (r.children[2] as HTMLElement).style.transform = `translateX(${units[i]!}px)`;
      });
    };

    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = reduced ? 1 : clamp((top - r.top) / Math.max(1, r.height - st.clientHeight));
      let settled = 1;
      rows.current.slice(0, lines.length).forEach((row, i) => {
        if (!row) return;
        // Lines lock one after another, each easing to a stop.
        const t = clamp((p - i * 0.07) / (0.78 - (lines.length - 1) * 0.07));
        const e = 1 - (1 - t) ** 3;
        settled = Math.min(settled, t);
        const dir = i % 2 ? -1 : 1;
        row.style.transform = `translate3d(${dir * (1 - e) * units[i]! * 0.96}px, 0, 0)`;
        const fade = String(0.22 * clamp((1 - t) * 2.5));
        (row.children[0] as HTMLElement).style.opacity = fade;
        (row.children[2] as HTMLElement).style.opacity = fade;
      });
      if (after.current) {
        const c = reduced ? 1 : clamp((p - 0.82) / 0.14);
        after.current.style.opacity = String(c);
        after.current.style.transform = `translateY(${(1 - c) * 16}px)`;
        after.current.style.visibility = settled > 0.9 ? "visible" : "hidden";
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const refit = () => {
      fit();
      kick();
    };
    fit();
    draw();
    document.fonts?.ready.then(refit);
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", refit);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
      removeEventListener("resize", refit);
    };
  }, [key, lines.length, width, top]);

  // No inherited transitions: a page-wide rule would delay sizes that are measured straight away.
  const copy: CSSProperties = { position: "absolute", left: 0, top: 0, color: ghost, transition: "none" };

  return (
    <div ref={root} className={className} style={{ height: `${length * 100}vh`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top, height: `calc(100vh - ${top}px)`, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily, fontWeight, transition: "none" }}>
        <h2 aria-label={lines.join(" ")} style={{ margin: 0, font: "inherit", display: "flex", flexDirection: "column", alignItems: "center", transition: "none" }}>
          {lines.map((line, i) => (
            <span
              key={i}
              aria-hidden
              ref={(el) => void (rows.current[i] = el)}
              style={{ display: "block", position: "relative", whiteSpace: "nowrap", lineHeight: 0.9, letterSpacing: "-0.05em", willChange: "transform", transition: "none" }}
            >
              <span style={copy}>{line}</span>
              <span style={{ display: "inline-block", transition: "none" }}>{line}</span>
              <span style={copy}>{line}</span>
            </span>
          ))}
        </h2>
        {children ? <div ref={after} style={{ marginTop: 32, textAlign: "center", opacity: 0, transition: "none" }}>{children}</div> : null}
      </div>
    </div>
  );
}
