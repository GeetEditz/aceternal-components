"use client";

/*
  Uncover: at the end of a page, the page lifts away like a curtain and uncovers a footer that was waiting
  underneath. A giant word in the footer rises into place letter by letter as it is uncovered.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type UncoverProps = {
  /** The page. It is what lifts away, so it needs an opaque background. */
  children: ReactNode;
  /** The giant word. */
  word: string;
  /** Anything to show under the word: links, a line of text, a button. */
  reveal?: ReactNode;
  /** Background of the footer that is uncovered. */
  background?: string;
  /** Colour of the word and the footer's text. */
  color?: string;
  /** Background of the page that lifts away. */
  pageBackground?: string;
  /** Colour of the word's letters while they are rising, as the first of two. Optional second colour fills them in. */
  accent?: string;
  /** Height of the footer. */
  height?: string;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = (t: number) => 1 - (1 - t) ** 3;

export function Uncover({ children, word, reveal, background = "#0b0b0b", color = "#f4f1ea", pageBackground = "#f4f1ea", accent, height = "100vh", fontFamily, className, style }: UncoverProps) {
  const holder = useRef<HTMLDivElement>(null);
  const letter = useRef<(HTMLSpanElement | null)[]>([]);
  const extra = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const chars = Array.from(word);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setStill(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const h = holder.current;
    if (still || !h) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = h.getBoundingClientRect();
      // 0 when the footer's top edge reaches the bottom of the screen, 1 when it is fully uncovered.
      const p = clamp((innerHeight - r.top) / Math.max(1, Math.min(r.height, innerHeight)));
      const n = chars.length;
      for (let i = 0; i < n; i++) {
        const el = letter.current[i];
        if (!el) continue;
        const t = out(clamp((p - 0.1 - (i / n) * 0.4) / 0.4));
        el.style.transform = `translate3d(0, ${(1 - t) * 105}%, 0)`;
        if (accent) el.style.color = t < 0.999 ? accent : "";
      }
      if (extra.current) {
        const t = clamp((p - 0.7) / 0.3);
        extra.current.style.opacity = String(t);
        extra.current.style.transform = `translate3d(0, ${(1 - t) * 24}px, 0)`;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
    };
  }, [still, chars.length, accent]);

  const inner = (
    <div style={{ height, background, color, display: "grid", gridTemplateRows: "1fr auto", padding: "clamp(20px, 4vw, 56px)", boxSizing: "border-box", fontFamily }}>
      <div aria-hidden={false} style={{ alignSelf: "center", textAlign: "center" }}>
        <div role="presentation" style={{ fontSize: `min(34vh, ${Math.min(26, 92 / (0.74 * Math.max(1, chars.length))).toFixed(2)}vw)`, fontWeight: 900, lineHeight: 0.82, letterSpacing: "-0.06em", textTransform: "uppercase", whiteSpace: "nowrap", overflow: "hidden", padding: "0.04em 0 0.06em" }}>
          <span className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
            {word}
          </span>
          <span aria-hidden style={{ display: "inline-block" }}>
            {chars.map((c, i) => (
              <span key={i} ref={(el) => void (letter.current[i] = el)} style={{ display: "inline-block", whiteSpace: "pre", willChange: still ? undefined : "transform", transition: "none" }}>
                {c}
              </span>
            ))}
          </span>
        </div>
      </div>
      {reveal ? (
        <div ref={extra} style={{ opacity: still ? 1 : 0, transition: "none" }}>
          {reveal}
        </div>
      ) : null}
    </div>
  );

  if (still)
    return (
      <div className={className} style={style}>
        <div style={{ background: pageBackground }}>{children}</div>
        {inner}
      </div>
    );

  return (
    <div className={className} style={{ position: "relative", ...style }}>
      <div style={{ position: "relative", zIndex: 1, background: pageBackground }}>{children}</div>
      <div ref={holder} style={{ position: "relative", height, clipPath: "inset(0)" }}>
        <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, height }}>{inner}</div>
      </div>
    </div>
  );
}
