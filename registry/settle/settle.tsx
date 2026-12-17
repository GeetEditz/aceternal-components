"use client";

/*
  Settle: a headline built from rows of huge words. Each row is a strip of other words that slides through
  the screen, in the opposite direction to its neighbours, and comes to rest with your line exactly in the
  middle. Tied to scroll. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type SettleProps = {
  /** The lines of your headline, top to bottom. */
  lines: string[];
  /** Words that pass through the rows before the line arrives. */
  filler?: string[];
  /** Colour of the line given by accentLine. */
  accent?: string;
  /** Which line takes the accent colour. Default: the last. Use -1 for none. */
  accentLine?: number;
  /** How much scrolling the headline takes, in screen heights. */
  length?: number;
  /** Font size of the rows. */
  size?: string;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

type Meas = { tLeft: number; tW: number; travel: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = (t: number) => 1 - (1 - t) ** 3;
const FILL = ["Design", "Build", "Ship", "Test", "Draw", "Make", "Print", "Write"];
const K = 5;

export function Settle({ lines, filler = FILL, accent = "#ff5b37", accentLine, length = 1.4, size = "clamp(3rem, 11vw, 10rem)", fontFamily, className, style }: SettleProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<(HTMLDivElement | null)[]>([]);
  const meas = useRef<Meas[]>([]);
  const [still, setStill] = useState(false);
  const R = lines.length;
  const hot = accentLine ?? R - 1;

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setStill(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const st = stage.current;
    const rt = root.current;
    if (still || !st || !rt || R === 0) return;
    let raf = 0;
    let dead = false;

    const measure = () => {
      meas.current = strip.current.map((el) => {
        const t = el?.children[K] as HTMLElement | undefined;
        if (!el || !t) return { tLeft: 0, tW: 0, travel: 0 };
        return { tLeft: t.offsetLeft, tW: t.offsetWidth, travel: t.offsetLeft * 0.62 };
      });
      draw();
    };
    const draw = () => {
      raf = 0;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const room = rt.offsetHeight - H;
      const p = room > 0 ? clamp(-rt.getBoundingClientRect().top / room) : 1;
      const stagger = 0.09;
      const span = 0.78 - (R - 1) * stagger;
      for (let i = 0; i < R; i++) {
        const el = strip.current[i];
        const m = meas.current[i];
        if (!el || !m) continue;
        const e = out(clamp((p - i * stagger) / span));
        const dir = i % 2 === 0 ? 1 : -1;
        const x = W / 2 - (m.tLeft + m.tW / 2) + dir * (1 - e) * m.travel;
        el.style.transform = `translate3d(${x}px, 0, 0)`;
        for (let j = 0; j < el.children.length; j++) {
          const c = el.children[j] as HTMLElement;
          if (j !== K) c.style.opacity = String(0.62 * (1 - e) + 0.1);
        }
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    measure();
    void document.fonts?.ready.then(() => !dead && measure());
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    addEventListener("scroll", kick, { passive: true });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", kick);
    };
  }, [still, R, lines, filler]);

  const h = { fontSize: size, fontWeight: 900, lineHeight: 0.92, letterSpacing: "-0.055em", textTransform: "uppercase" as const };

  if (still)
    return (
      <div className={className} style={{ minHeight: "100vh", display: "grid", placeContent: "center", textAlign: "center", padding: 24, fontFamily, ...style }}>
        <h2 style={{ margin: 0, ...h }}>
          {lines.map((l, i) => (
            <span key={l} style={{ display: "block", color: i === hot ? accent : undefined }}>
              {l}
            </span>
          ))}
        </h2>
      </div>
    );

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `${(length + 1) * 100}vh`, fontFamily, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", display: "grid", alignContent: "center", transition: "none" }}>
        <h2 aria-label={lines.join(" ")} style={{ margin: 0, ...h }}>
          {lines.map((line, i) => (
            <div key={`${line}-${i}`} aria-hidden style={{ position: "relative", height: "0.98em", width: "100%" }}>
              <div ref={(el) => void (strip.current[i] = el)} style={{ position: "absolute", left: 0, top: 0, display: "flex", alignItems: "center", gap: "0.32em", whiteSpace: "nowrap", willChange: "transform", transition: "none" }}>
                {[...Array(K).keys()].map((j) => (
                  <span key={`a${j}`} style={{ WebkitTextFillColor: "transparent", WebkitTextStroke: "0.014em currentColor", opacity: 0.4, transition: "none" }}>
                    {filler[(i * 3 + j) % filler.length]}
                  </span>
                ))}
                <span style={{ color: i === hot ? accent : undefined, transition: "none" }}>{line}</span>
                {[...Array(K).keys()].map((j) => (
                  <span key={`b${j}`} style={{ WebkitTextFillColor: "transparent", WebkitTextStroke: "0.014em currentColor", opacity: 0.4, transition: "none" }}>
                    {filler[(i * 3 + j + K) % filler.length]}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </h2>
      </div>
    </div>
  );
}
