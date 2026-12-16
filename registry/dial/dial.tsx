"use client";

/*
  Dial: a chapter list set on the rim of a large wheel. Scrolling turns the wheel, each chapter comes
  round to the pointer and its story fades in beside it. Self-contained: React only.
*/

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type DialItem = { label: string; title: string; body?: ReactNode; media?: ReactNode };

export type DialProps = {
  items: DialItem[];
  /** Colour of the pointer and the chapter at the pointer. */
  accent?: string;
  /** Degrees between one chapter and the next. */
  step?: number;
  /** Scroll for each chapter, in screen heights. */
  per?: number;
  /** px: keep clear of a fixed header. */
  top?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pad = (n: number) => String(n + 1).padStart(2, "0");

export function Dial({ items, accent = "#ff5b37", step = 15, per = 0.85, top = 0, fontFamily = "inherit", className, style }: DialProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const ticks = useRef<SVGGElement>(null);
  const pointer = useRef<SVGPathElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const n = items.length;
  const key = items.map((i) => i.label).join();

  useEffect(() => {
    const st = stage.current;
    const rt = root.current;
    if (!st || !rt) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let pos = 0;
    let built = "";

    // Tick marks around the rim, four to a chapter. They are rebuilt only when the wheel changes size.
    const buildTicks = (R: number, cx: number, cy: number) => {
      const g = ticks.current;
      if (!g) return;
      g.replaceChildren();
      const count = (n - 1) * 4 + 41;
      for (let j = 0; j < count; j++) {
        const a = (((j - 20) * step) / 4) * (Math.PI / 180);
        const major = (j - 20) % 4 === 0;
        const len = major ? 16 : 8;
        const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
        l.setAttribute("x1", String(cx + Math.cos(a) * (R - len)));
        l.setAttribute("y1", String(cy + Math.sin(a) * (R - len)));
        l.setAttribute("x2", String(cx + Math.cos(a) * R));
        l.setAttribute("y2", String(cy + Math.sin(a) * R));
        l.setAttribute("stroke", "currentColor");
        l.setAttribute("stroke-opacity", major ? "0.9" : "0.4");
        g.appendChild(l);
      }
    };

    const target = () => {
      const r = rt.getBoundingClientRect();
      return clamp((top - r.top) / Math.max(1, r.height - st.clientHeight)) * (n - 1);
    };

    const draw = () => {
      raf = 0;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const wide = W >= 760;
      const R = wide ? H * 0.78 : H * 0.66;
      const rimX = wide ? W * 0.34 : W * 0.17;
      const cx = rimX - R;
      const cy = H / 2;
      const goal = target();
      pos = reduced ? goal : pos + (goal - pos) * 0.16;
      const moving = !reduced && Math.abs(goal - pos) > 0.0008;

      const sig = `${R}|${cx}|${cy}|${step}`;
      if (sig !== built) {
        built = sig;
        buildTicks(R, cx, cy);
      }
      ring.current?.setAttribute("cx", String(cx));
      ring.current?.setAttribute("cy", String(cy));
      ring.current?.setAttribute("r", String(R));
      ticks.current?.setAttribute("transform", `rotate(${-pos * step} ${cx} ${cy})`);
      // The pointer is a small notch on the rim at the right-hand side of the wheel.
      pointer.current?.setAttribute("d", `M ${rimX + 2} ${cy} l 22 -9 v 18 z`);

      for (let i = 0; i < n; i++) {
        const theta = (i - pos) * step;
        const near = Math.exp(-((theta / (step * 0.55)) ** 2));
        const el = labels.current[i];
        if (el) {
          // On a narrow screen the story takes the room, so the labels step aside; the wheel and pointer remain.
          const seen = wide ? clamp(1 - Math.abs(theta) / 64) : 0;
          el.style.opacity = String(seen * (0.35 + 0.65 * near));
          el.style.visibility = seen > 0.02 ? "visible" : "hidden";
          el.tabIndex = seen > 0.02 ? 0 : -1;
          el.style.transform = `translate(${cx}px, ${cy}px) rotate(${theta}deg) translate(${R + 34}px, 0) scale(${1 + 0.55 * near})`;
          el.style.color = near > 0.6 ? accent : "inherit";
          if (el.getAttribute("aria-current") !== String(near > 0.6)) el.setAttribute("aria-current", String(near > 0.6));
        }
        const pn = panels.current[i];
        if (pn) {
          const d = i - pos;
          const f = clamp(1 - Math.abs(d) * 2.2);
          pn.style.opacity = String(f);
          pn.style.transform = `translateY(${d * 46}px)`;
          pn.style.visibility = f > 0.01 ? "visible" : "hidden";
          (pn as HTMLDivElement & { inert: boolean }).inert = f < 0.5;
          pn.style.left = `${wide ? W * 0.45 : W * 0.27}px`;
          pn.style.width = `${wide ? W * 0.45 : W * 0.68}px`;
        }
      }
      if (moving) raf = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    pos = target();
    draw();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
    };
  }, [n, key, step, top, accent]);

  const go = (i: number) => {
    const rt = root.current;
    const st = stage.current;
    if (!rt || !st) return;
    const y = rt.getBoundingClientRect().top + scrollY + (i / Math.max(1, n - 1)) * (rt.offsetHeight - st.clientHeight) - top;
    scrollTo({ top: y, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div ref={root} className={className} style={{ height: `${((n - 1) * per + 1) * 100}vh`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top, height: `calc(100vh - ${top}px)`, overflow: "hidden", fontFamily, transition: "none" }}>
        <svg aria-hidden width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
          <circle ref={ring} fill="none" stroke="currentColor" strokeOpacity={0.4} />
          <g ref={ticks} />
          <path ref={pointer} fill={accent} />
        </svg>
        <ul role="list" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {items.map((it, i) => (
            <li key={i} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <button
                ref={(el) => void (labels.current[i] = el)}
                type="button"
                onClick={() => go(i)}
                style={{ position: "absolute", left: 0, top: 0, marginTop: -12, height: 24, padding: 0, border: 0, background: "none", font: "inherit", fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em", cursor: "pointer", whiteSpace: "nowrap", transformOrigin: "0 50%", pointerEvents: "auto", color: "inherit", transition: "none" }}
              >
                <span style={{ marginRight: 10, fontSize: 11, opacity: 0.6, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", letterSpacing: ".1em" }}>{pad(i)}</span>
                {it.label}
              </button>
              <div ref={(el) => void (panels.current[i] = el)} style={{ position: "absolute", top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", pointerEvents: "auto", transition: "none" }}>
                <p style={{ margin: 0, fontSize: 12, letterSpacing: ".14em", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: accent }}>
                  {pad(i)} / {pad(n - 1)}
                </p>
                <h3 style={{ margin: "14px 0 0", fontSize: "clamp(2.2rem, 5.4vw, 5rem)", lineHeight: 0.95, fontWeight: 800, letterSpacing: "-0.045em" }}>{it.title}</h3>
                {it.body ? <div style={{ marginTop: 20, maxWidth: "42ch", lineHeight: 1.6, opacity: 0.72 }}>{it.body}</div> : null}
                {it.media ? <div style={{ marginTop: 28 }}>{it.media}</div> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
