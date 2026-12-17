"use client";

/*
  Flythrough: huge words hang in depth, one behind another. Scrolling flies the camera through them: the next
  word grows out of the distance toward the centre, then the one you are passing swells past you and is gone.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type FlythroughItem = {
  word: string;
  /** A short line under the word while it is in front of you. */
  note?: string;
};

export type FlythroughProps = {
  items: FlythroughItem[];
  /** Colour of the word in front of you. The ones behind it are outlined. */
  accent?: string;
  /** Scroll for each word, in screen heights. */
  per?: number;
  /** Font size of the words. */
  size?: string;
  /** Px of fixed header to keep clear of. */
  top?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SIDE = [0, 1, -1, 0.7, -0.8, 0.4, -0.5, 0.9];
const LIFT = [0, -0.6, 0.5, -0.3, 0.7, -0.5, 0.2, -0.8];

export function Flythrough({ items, accent = "#ff5b37", per = 0.8, size = "clamp(4rem, 17vw, 16rem)", top = 0, fontFamily, className, style }: FlythroughProps) {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<(HTMLDivElement | null)[]>([]);
  const count = useRef<HTMLSpanElement>(null);
  const [still, setStill] = useState(false);
  const n = items.length;

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setStill(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const rt = root.current;
    if (still || !rt || n === 0) return;
    let raf = 0;
    let lead = -1;
    const draw = () => {
      raf = 0;
      const W = innerWidth;
      const H = innerHeight - top;
      const room = rt.offsetHeight - innerHeight;
      const p = room > 0 ? clamp(-rt.getBoundingClientRect().top / room) : 0;
      const pos = p * (n - 1);
      for (let i = 0; i < n; i++) {
        const el = word.current[i];
        if (!el) continue;
        const d = i - pos;
        const gone = d < -0.8 || d > 2.3;
        el.style.visibility = gone ? "hidden" : "visible";
        if (gone) continue;
        const sc = Math.exp(-d * 1.5);
        const fade = d >= 0 ? clamp(1 - d * 0.45) : clamp((d + 0.8) / 0.45);
        const spread = d >= 0 ? 0.07 * d : 0.55 * -d;
        const x = SIDE[i % SIDE.length]! * W * spread;
        const y = LIFT[i % LIFT.length]! * H * spread;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${sc})`;
        el.style.opacity = String(fade);
        const front = Math.abs(d) < 0.5;
        el.dataset.front = front ? "1" : "0";
        const w = el.firstElementChild as HTMLElement;
        w.style.color = front ? accent : "transparent";
        (w.firstElementChild as HTMLElement).style.webkitTextStrokeColor = front ? "transparent" : "rgba(128,128,128,.75)";
        const note = el.lastElementChild as HTMLElement | null;
        if (note && note !== w) note.style.opacity = String(clamp(1 - Math.abs(d) * 2.4));
      }
      const now = Math.round(pos);
      if (now !== lead && count.current) {
        lead = now;
        count.current.textContent = `${String(now + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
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
  }, [still, n, top, accent]);

  const list = (
    <ol style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", margin: 0, padding: 0, listStyle: "none" }}>
      {items.map((it) => (
        <li key={it.word}>
          {it.word}
          {it.note ? `. ${it.note}` : ""}
        </li>
      ))}
    </ol>
  );

  if (still)
    return (
      <div className={className} style={{ fontFamily, ...style }}>
        {items.map((it) => (
          <div key={it.word} style={{ padding: "12vh 24px", textAlign: "center" }}>
            <div style={{ fontSize: size, fontWeight: 900, lineHeight: 0.85, letterSpacing: "-0.055em", color: accent }}>{it.word}</div>
            {it.note ? <p style={{ margin: "20px auto 0", maxWidth: "36ch", opacity: 0.7 }}>{it.note}</p> : null}
          </div>
        ))}
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `${Math.max(1, (n - 1) * per) * 100 + 100}vh`, fontFamily, ...style }}>
      <div style={{ position: "sticky", top, height: `calc(100vh - ${top}px)`, overflow: "hidden", transition: "none" }}>
        {list}
        {items.map((it, i) => (
          <div
            key={it.word}
            ref={(el) => void (word.current[i] = el)}
            aria-hidden
            style={{ position: "absolute", inset: 0, display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", willChange: "transform, opacity", visibility: i === 0 ? "visible" : "hidden", transition: "none" }}
          >
            <div style={{ fontSize: size, fontWeight: 900, lineHeight: 0.85, letterSpacing: "-0.055em", textTransform: "uppercase", color: "transparent", transition: "none" }}>
              <span style={{ WebkitTextStrokeWidth: "0.012em", WebkitTextStrokeColor: "rgba(128,128,128,.75)" }}>{it.word}</span>
            </div>
            {it.note ? <div style={{ marginTop: 22, maxWidth: "min(34ch, 84vw)", fontSize: 18, opacity: 0, transition: "none" }}>{it.note}</div> : null}
          </div>
        ))}
        <span ref={count} aria-hidden style={{ position: "absolute", left: 28, bottom: 24, fontSize: 12, letterSpacing: "0.2em", opacity: 0.6, fontVariantNumeric: "tabular-nums" }}>
          01 / {String(n).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
