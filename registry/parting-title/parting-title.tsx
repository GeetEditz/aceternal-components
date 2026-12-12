"use client";

/*
  PartingTitle: a headline that opens as you scroll. The two halves move apart, a picture appears
  between them like a word in the sentence, then grows until it fills the screen. Put any media in as
  children (img, video, your own React). Self-contained: React only.
*/

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type PartingTitleProps = {
  /** The words before and after the picture. */
  before: string;
  after: string;
  /** The picture. It is laid out at full-screen size and revealed. */
  children: ReactNode;
  /** Shown over the picture once it fills the screen. */
  caption?: ReactNode;
  /** How much scrolling the whole opening takes, in screen heights. */
  length?: number;
  /** px: space left around the picture when it is fully open. */
  margin?: number;
  /** px: keep clear of a fixed header. */
  top?: number;
  fontFamily?: string;
  fontWeight?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function PartingTitle({ before, after, children, caption, length = 2.6, margin = 16, top = 0, fontFamily = "inherit", fontWeight = 900, className, style }: PartingTitleProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLSpanElement>(null);
  const last = useRef<HTMLSpanElement>(null);
  const cap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const st = stage.current;
    const fr = frame.current;
    const a = first.current;
    const b = last.current;
    if (!el || !st || !fr || !a || !b || !media.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let size = 0;
    let column = false;

    // Set the words as large as one line allows; on narrow screens they stack above and below.
    const fit = () => {
      column = st.clientWidth < 760;
      st.style.fontSize = "100px";
      const natural = column ? Math.max(a.offsetWidth, b.offsetWidth) : a.offsetWidth + b.offsetWidth;
      // Side by side, the line also has to hold the picture and its gaps (2.46 text sizes) once parted.
      size = Math.min((100 * st.clientWidth * (column ? 0.86 : 0.94)) / Math.max(1, natural + (column ? 0 : 246)), st.clientHeight * 0.18);
      st.style.fontSize = `${size}px`;
    };

    const draw = () => {
      raf = 0;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const r = el.getBoundingClientRect();
      // With reduced motion, hold the moment where the words have parted around the picture.
      const p = reduced ? 0.34 : clamp((top - r.top) / Math.max(1, r.height - H));

      const open = ease(clamp(p / 0.34)); // the gap appears
      const grow = ease(clamp((p - 0.34) / 0.5)); // the picture takes over
      const slotW = column ? size * 2.4 : size * 2.1;
      const slotH = size * 0.82;
      const w = lerp(slotW * open, W - margin * 2, grow);
      const h = lerp(slotH * clamp(open * 4), H - margin * 2, grow);
      fr.style.width = `${w}px`;
      fr.style.height = `${h}px`;
      fr.style.borderRadius = `${lerp(size * 0.14, 18, grow)}px`;
      fr.style.opacity = p > 0.005 ? "1" : "0";

      // The words sit either side of the picture, pushed out by its edges.
      const gap = size * 0.18 * open;
      if (column) {
        a.style.transform = `translate(-50%, ${-h / 2 - gap - a.offsetHeight}px)`;
        b.style.transform = `translate(-50%, ${h / 2 + gap}px)`;
      } else {
        const space = size * 0.24 * (1 - open); // an ordinary word space before it opens
        const shift = ((a.offsetWidth - b.offsetWidth) / 2) * (1 - open);
        a.style.transform = `translate(${-w / 2 - gap - space / 2 - a.offsetWidth + shift}px, -50%)`;
        b.style.transform = `translate(${w / 2 + gap + space / 2 + shift}px, -50%)`;
      }
      const fade = 1 - clamp(grow * 1.6);
      a.style.opacity = b.style.opacity = String(fade);
      // The picture settles from slightly close up as it is revealed.
      media.current!.style.transform = `translate(-50%, -50%) scale(${lerp(1.25, 1, ease(clamp(p / 0.84)))})`;
      media.current!.style.width = `${W - margin * 2}px`;
      media.current!.style.height = `${H - margin * 2}px`;
      if (cap.current) {
        const c = clamp((p - 0.82) / 0.14);
        cap.current.style.opacity = String(c);
        cap.current.style.transform = `translateY(${(1 - c) * 14}px)`;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const refit = () => {
      fit();
      kick();
    };
    if (reduced) el.style.height = "auto";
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
  }, [before, after, margin, top]);

  const word: CSSProperties = { position: "absolute", left: "50%", top: "50%", whiteSpace: "nowrap", lineHeight: 1, letterSpacing: "-0.055em", willChange: "transform", transition: "none" };

  return (
    <div ref={root} className={className} style={{ height: `${length * 100}vh`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top, height: `calc(100vh - ${top}px)`, overflow: "hidden", fontFamily, fontWeight, transition: "none" }}>
        <h2 aria-label={`${before} ${after}`} style={{ margin: 0, font: "inherit", transition: "none" }}>
          <span ref={first} aria-hidden style={word}>
            {before}
          </span>
          <span ref={last} aria-hidden style={word}>
            {after}
          </span>
        </h2>
        <div ref={frame} style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", overflow: "hidden", width: 0, height: 0, opacity: 0, transition: "none" }}>
          <div ref={media} style={{ position: "absolute", left: "50%", top: "50%", transition: "none" }}>
            {children}
          </div>
          {caption ? (
            <div ref={cap} style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "80px 32px 28px", background: "linear-gradient(transparent, rgba(0,0,0,.65))", color: "#fff", opacity: 0, fontSize: 16, fontWeight: 500 }}>
              {caption}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
