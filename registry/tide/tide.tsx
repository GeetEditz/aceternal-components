"use client";

/*
  Tide: a contour map of invented land that floods as you scroll. The terrain stays still while the sea
  rises over it, so islands shrink, valleys fill and the coastline moves across the map. Put your own
  headline on top. Drawn on one canvas. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type TideProps = {
  /** Anything to show over the map, such as a headline. */
  children?: ReactNode;
  /** Shallow and deep water. */
  sea?: [string, string];
  /** Land colours from the shore up to the peaks. */
  land?: string[];
  /** Colour of the contour lines. */
  line?: string;
  /** Colour of the coastline. */
  coast?: string;
  /** How many contour levels. */
  levels?: number;
  /** Changes the shape of the land. */
  seed?: number;
  /** Size of the land features. Larger is bigger and smoother. */
  scale?: number;
  /** Sea level at the top and bottom of the scroll, from 0 to 1. */
  range?: [number, number];
  /** Show the sea level readout in the corner. */
  readout?: boolean;
  /** How much scrolling the flood takes, in screen heights. */
  length?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
type RGB = [number, number, number];
const rgb = (h: string): RGB => {
  const s = h.replace("#", "");
  const f = s.length === 3 ? s.split("").map((c) => c + c).join("") : s;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
};

const hash = (x: number, y: number, s: number) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
const vnoise = (x: number, y: number, s: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s);
  const b = hash(xi + 1, yi, s);
  const c = hash(xi, yi + 1, s);
  const d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

export function Tide({ children, sea = ["#2f7191", "#12354b"], land = ["#f1e8d2", "#e3d6b4", "#cdc79b", "#b3b987", "#93a577", "#738a68"], line = "#3a2f20", coast = "#ffffff", levels = 14, seed = 3, scale = 1, range = [0.2, 0.74], readout = true, length = 2, className, style }: TideProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const level = useRef<HTMLSpanElement>(null);
  const [still, setStill] = useState(false);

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
    const canvas = cv.current;
    if (!st || !rt || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let field = new Float32Array(0);
    let grad = new Float32Array(0);
    let img: ImageData | null = null;
    let cw = 0;
    let ch = 0;
    const shallow = rgb(sea[0]);
    const deep = rgb(sea[1]);
    const ramp = land.map(rgb);
    const lineC = rgb(line);
    const coastC = rgb(coast);
    const L = Math.max(4, Math.round(levels));

    /* The land is built once, at the size it is drawn. Only the sea level changes after that. */
    const build = () => {
      const W = st.clientWidth;
      const H = st.clientHeight;
      if (!W || !H) return;
      const res = Math.min(1, 900 / W);
      cw = Math.round(W * res);
      ch = Math.round(H * res);
      canvas.width = cw;
      canvas.height = ch;
      field = new Float32Array(cw * ch);
      grad = new Float32Array(cw * ch);
      const freq = 2.6 / Math.max(0.2, scale);
      let lo = 1;
      let hi = 0;
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
          const nx = (x / ch) * freq + 11.3;
          const ny = (y / ch) * freq + 7.1;
          let v = 0;
          let amp = 0.5;
          let fr = 1;
          for (let o = 0; o < 5; o++) {
            v += amp * vnoise(nx * fr, ny * fr, seed + o * 17);
            amp *= 0.5;
            fr *= 2.03;
          }
          field[y * cw + x] = v;
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
      const span = Math.max(1e-6, hi - lo);
      for (let i = 0; i < field.length; i++) field[i] = (field[i]! - lo) / span;
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
          const i = y * cw + x;
          const gx = (field[y * cw + Math.min(cw - 1, x + 1)]! - field[y * cw + Math.max(0, x - 1)]!) / 2;
          const gy = (field[Math.min(ch - 1, y + 1) * cw + x]! - field[Math.max(0, y - 1) * cw + x]!) / 2;
          grad[i] = Math.hypot(gx, gy) + 1e-5;
        }
      img = ctx.createImageData(cw, ch);
      draw();
    };

    const draw = () => {
      raf = 0;
      if (!img) return;
      const room = rt.offsetHeight - st.clientHeight;
      const p = still || room <= 0 ? 0.5 : clamp(-rt.getBoundingClientRect().top / room);
      const sl = range[0] + (range[1] - range[0]) * ease(p);
      const d = img.data;
      const nr = ramp.length - 1;
      for (let i = 0, j = 0; i < field.length; i++, j += 4) {
        const h = field[i]!;
        const g = grad[i]!;
        const v = h * L;
        const n = Math.round(v);
        const dist = Math.abs(v - n) / (g * L); // distance from the nearest contour, in pixels
        const major = n % 4 === 0;
        let r: number;
        let gg: number;
        let b: number;
        let la: number; // contour line strength
        if (h < sl) {
          const t = clamp(((sl - h) / sl) * 1.7);
          r = shallow[0] + (deep[0] - shallow[0]) * t;
          gg = shallow[1] + (deep[1] - shallow[1]) * t;
          b = shallow[2] + (deep[2] - shallow[2]) * t;
          la = (major ? 0.2 : 0.09) * clamp(1.15 - dist);
          r += (255 - r) * la;
          gg += (255 - gg) * la;
          b += (255 - b) * la;
        } else {
          const u = clamp((h - sl) / Math.max(0.05, 1 - sl)) * nr;
          const k = Math.min(nr - 1, Math.floor(u));
          const f = u - k;
          const a = ramp[k]!;
          const c = ramp[Math.min(nr, k + 1)]!;
          r = a[0] + (c[0] - a[0]) * f;
          gg = a[1] + (c[1] - a[1]) * f;
          b = a[2] + (c[2] - a[2]) * f;
          la = (major ? 0.55 : 0.28) * clamp(1.15 - dist);
          r += (lineC[0] - r) * la;
          gg += (lineC[1] - gg) * la;
          b += (lineC[2] - b) * la;
        }
        // The coastline, and a pale band of shallows along it.
        const cd = Math.abs(h - sl) / g;
        const ca = clamp(1.7 - cd);
        if (h < sl) {
          const sh = clamp(1 - cd / 14) * 0.22;
          r += (255 - r) * sh;
          gg += (255 - gg) * sh;
          b += (255 - b) * sh;
        }
        r += (coastC[0] - r) * ca;
        gg += (coastC[1] - gg) * ca;
        b += (coastC[2] - b) * ca;
        d[j] = r;
        d[j + 1] = gg;
        d[j + 2] = b;
        d[j + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      if (level.current) {
        const m = Math.round(-30 + 150 * ease(p));
        level.current.textContent = `${m >= 0 ? "+" : "−"}${Math.abs(m)} m`;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    build();
    const ro = new ResizeObserver(build);
    ro.observe(st);
    addEventListener("scroll", kick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", kick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, seed, scale, levels, range[0], range[1], sea[0], sea[1], line, coast, land.join(",")]);

  return (
    <div ref={root} className={className} style={{ position: "relative", height: still ? "100vh" : `${(length + 1) * 100}vh`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", background: sea[1], transition: "none" }}>
        <canvas ref={cv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
        {children ? <div style={{ position: "absolute", inset: 0, display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", padding: "0 24px" }}>{children}</div> : null}
        {readout ? (
          <div aria-hidden style={{ position: "absolute", left: "clamp(20px, 4vw, 56px)", bottom: 28, color: "#fff", fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", textShadow: "0 1px 12px rgba(0,0,0,.45)" }}>
            Sea level{" "}
            <span ref={level} style={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
              −30 m
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
