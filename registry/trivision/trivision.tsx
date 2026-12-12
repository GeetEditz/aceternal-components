"use client";

/*
  Trivision: the three-sided billboard. The picture is cut into upright slats, each one a prism, and they
  turn one after another to show the next picture. Faces can be images or any React.
  Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type TrivisionProps = {
  /** The pictures, two or more. Each is laid out at the billboard's full size. */
  faces: ReactNode[];
  /** Names for the pictures, used by screen readers and the buttons. */
  labels?: string[];
  /** How many slats. */
  slats?: number;
  /** ms for one slat to turn. */
  duration?: number;
  /** ms between one slat starting and the next. */
  stagger?: number;
  /** ms to hold each picture. 0 turns only on demand. */
  interval?: number;
  /** width / height. */
  ratio?: number;
  controls?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function Trivision({ faces, labels, slats = 16, duration = 900, stagger = 55, interval = 4200, ratio = 16 / 9, controls = true, className, style }: TrivisionProps) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Which picture is on each of the three sides, and how many third-turns have been made.
  const [state, setState] = useState(() => ({ sides: [0, 1 % faces.length, 2 % faces.length], turns: 0, at: 0 }));
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  const show = (index: number) =>
    setState((s) => {
      const at = ((index % faces.length) + faces.length) % faces.length;
      if (at === s.at) return s;
      const turns = s.turns + 1;
      const sides = [...s.sides];
      sides[turns % 3] = at; // the side about to come round
      return { sides, turns, at };
    });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setStill(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", f);
    };
  }, []);

  useEffect(() => {
    if (!interval || paused || still || faces.length < 2) return;
    const t = setTimeout(() => show(state.at + 1), interval);
    return () => clearTimeout(t);
  });

  const n = Math.max(1, Math.round(slats));
  const s = size.w / n;
  const depth = s / (2 * Math.sqrt(3)); // from the middle of the prism to a side
  const name = (i: number) => labels?.[i] ?? `Picture ${i + 1}`;
  const button: CSSProperties = { border: 0, background: "none", color: "inherit", cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 500, padding: "8px 0", transition: "opacity .2s" };

  return (
    <div className={className} style={style} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={(e) => setPaused(e.target.matches(":focus-visible"))} onBlur={() => setPaused(false)}>
      <div
        ref={box}
        role="img"
        aria-label={name(state.at)}
        onClick={() => show(state.at + 1)}
        style={{ position: "relative", width: "100%", aspectRatio: String(ratio), perspective: 2400, cursor: "pointer", overflow: "hidden" }}
      >
        {size.w === 0 ? <div style={{ position: "absolute", inset: 0 }}>{faces[0]}</div> : null}
        {size.w > 0 &&
          Array.from({ length: n }, (_, i) => (
            <div
              key={i}
              aria-hidden
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: i * s,
                width: s + 0.6,
                transformStyle: "preserve-3d",
                transform: `translateZ(${-depth}px) rotateY(${-120 * state.turns}deg)`,
                transition: still ? "none" : `transform ${duration}ms cubic-bezier(.65,0,.35,1) ${i * stagger}ms`,
              }}
            >
              {state.sides.map((face, k) => (
                <div key={k} style={{ position: "absolute", inset: 0, overflow: "hidden", backfaceVisibility: "hidden", transform: `rotateY(${120 * k}deg) translateZ(${depth}px)` }}>
                  <div style={{ position: "absolute", top: 0, left: -i * s, width: size.w, height: size.h }}>{faces[face]}</div>
                  {/* Sides turned away from the light are darker. */}
                  <div style={{ position: "absolute", inset: 0, background: "#000", opacity: k === state.turns % 3 ? 0 : 0.6, transition: still ? "none" : `opacity ${duration}ms ease ${i * stagger}ms` }} />
                </div>
              ))}
            </div>
          ))}
      </div>
      {controls && faces.length > 1 ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 10 }}>
          {faces.map((_, i) => (
            <button key={i} type="button" aria-pressed={i === state.at} onClick={() => show(i)} style={{ ...button, opacity: i === state.at ? 1 : 0.45 }}>
              {name(i)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
